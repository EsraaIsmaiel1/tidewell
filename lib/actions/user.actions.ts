'use server';

import { CountryCode, ProcessorTokenCreateRequest, ProcessorTokenCreateRequestProcessorEnum, Products } from 'plaid';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';

import { USER_COLUMNS, createAdminClient, createSessionClient } from '../supabase';
import { createBankAccount, getBank, getBankByFundingSourceUrl, getCurrentUser, getUserInfo } from '../data';
import { encryptId, extractCustomerIdFromUrl, parseStringify } from '../utils';
import { plaidClient } from '../plaid';
import { addFundingSource, createDwollaCustomer, dwollaErrorToField, updateDwollaCustomerAddress } from '../dwolla';
import { z } from 'zod';

// Every export here is a server action the browser can call with any arguments.
// Each one works only on the signed-in user from the session cookie.

export const signIn = async ({ email, password }: signInProps): Promise<User | { error: string }> => {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { error: error.message };

  const user = await getUserInfo({ userId: data.user.id });
  return user ?? { error: 'Your profile could not be found.' };
};

export const signUp = async ({
  password,
  ssn,
  ...userData
}: SignUpParams): Promise<SignUpResult> => {
  const { email, firstName, lastName, address1, city, state, postalCode, dateOfBirth } = userData;
  const supabase = await createSessionClient();
  const admin = createAdminClient();

  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: error.message };
  if (!data.user) return { error: "We couldn't create your account. Try again in a minute." };
  // With email confirmation on, Supabase answers a taken email with a placeholder user instead of an error.
  if (data.user.identities?.length === 0) {
    return { error: 'An account with this email already exists. Sign in instead.', field: 'email' };
  }

  try {
    // The SSN is only sent to Dwolla for identity verification; it is never stored.
    const dwollaCustomerUrl = await createDwollaCustomer({ ...userData, ssn, type: 'personal' });
    if (!dwollaCustomerUrl) throw new Error('Error creating Dwolla customer');

    const { data: newUser, error: dbError } = await admin
      .from('users')
      .insert({
        id: data.user.id,
        email,
        first_name: firstName,
        last_name: lastName,
        address1,
        city,
        state,
        postal_code: postalCode,
        date_of_birth: dateOfBirth,
        dwolla_customer_id: extractCustomerIdFromUrl(dwollaCustomerUrl),
        dwolla_customer_url: dwollaCustomerUrl,
      })
      .select(USER_COLUMNS)
      .single();
    if (dbError) throw dbError;

    // Email confirmation is on in the Supabase project: no session until the user confirms.
    if (!data.session) return { notice: `We sent a confirmation link to ${email}. Open it, then sign in.` };

    return newUser as unknown as User;
  } catch (error) {
    console.error('Error signing up', error);
    // Roll back the auth user so the same email can sign up again.
    await admin.auth.admin.deleteUser(data.user.id);
    // Never show raw service errors; Dwolla's validation messages are written for people, the rest are not.
    return dwollaErrorToField(error) ?? { error: "We couldn't create your account. Check your details and try again." };
  }
};

// Emails a recovery link that lands on /auth/callback, which signs the user in and opens /reset-password.
export const requestPasswordReset = async ({ email }: { email: string }): Promise<{ error: string } | { notice: string }> => {
  const supabase = await createSessionClient();
  // Supabase only redirects to URLs on the project's allow list, so a forged Host header can't send the link elsewhere.
  const origin = (await headers()).get('origin') ?? '';
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });
  if (error) return { error: error.message };

  // Same answer whether or not the email has an account, so emails can't be probed.
  return { notice: `If ${email} has a Tidewell account, we sent it a link to reset your password.` };
};

// Needs the recovery session that /auth/callback set from the emailed link.
export const updatePassword = async ({ password }: { password: string }): Promise<{ error: string } | { ok: true }> => {
  if (typeof password !== 'string' || password.length < 8) return { error: 'Use at least 8 characters.' };

  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: 'Your reset link has expired. Request a new one.' };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };
  return { ok: true };
};

// values echoes what was submitted, because React resets the form after every action.
export type ProfileFormState = { error?: string; field?: string; notice?: string; values?: Record<string, string> };

const addressSchema = z.object({
  address1: z.string().trim().min(1, 'Enter your street address.').max(50, 'Use 50 characters or fewer.'),
  city: z.string().trim().min(1, 'Enter your city.').max(50, 'Use 50 characters or fewer.'),
  state: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, 'Use the 2-letter state code, like NY.'),
  postalCode: z.string().trim().regex(/^\d{5}(-\d{4})?$/, 'Use a 5-digit ZIP code, like 11101.'),
});

// Dwolla holds the verified address used for transfers, so it is updated first and the profile only if that works.
export const updateAddress = async (_prev: ProfileFormState, formData: FormData): Promise<ProfileFormState> => {
  const user = await getCurrentUser();
  if (!user) return { error: 'Your session has ended. Sign in again.' };

  const values = Object.fromEntries(['address1', 'city', 'state', 'postalCode'].map((key) => [key, String(formData.get(key) ?? '')]));
  const parsed = addressSchema.safeParse(values);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: issue.message, field: String(issue.path[0]), values };
  }
  const address = parsed.data;

  try {
    await updateDwollaCustomerAddress(user.dwollaCustomerUrl, address);
  } catch (error) {
    console.error('Error updating Dwolla address', error);
    return { ...(dwollaErrorToField(error) ?? { error: "We couldn't update your address. Check it and try again." }), values };
  }

  const { error } = await createAdminClient()
    .from('users')
    .update({ address1: address.address1, city: address.city, state: address.state, postal_code: address.postalCode })
    .eq('id', user.id);
  if (error) {
    console.error('Error saving address', error);
    return { error: "We couldn't save your address. Try again in a minute.", values };
  }

  revalidatePath('/profile');
  return { notice: 'Your address is updated.', values: address };
};

// Asks for the current password so someone at an unlocked computer can't take over the account.
export const changePassword = async (_prev: ProfileFormState, formData: FormData): Promise<ProfileFormState> => {
  const currentPassword = String(formData.get('currentPassword') ?? '');
  const newPassword = String(formData.get('newPassword') ?? '');
  if (!currentPassword) return { error: 'Enter your current password.', field: 'currentPassword' };
  if (newPassword.length < 8) return { error: 'Use at least 8 characters.', field: 'newPassword' };
  if (newPassword === currentPassword) return { error: 'Choose a password you are not using now.', field: 'newPassword' };

  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return { error: 'Your session has ended. Sign in again.' };

  const { error: wrongPassword } = await supabase.auth.signInWithPassword({ email: data.user.email, password: currentPassword });
  if (wrongPassword) return { error: 'That is not your current password.', field: 'currentPassword' };

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { error: error.message, field: 'newPassword' };
  return { notice: 'Your password is changed.' };
};

export async function getLoggedInUser(): Promise<User | null> {
  return getCurrentUser();
}

export const logoutAccount = async () => {
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signOut();
  return !error;
};

export const createLinkToken = async () => {
  const user = await getCurrentUser();
  if (!user) return undefined;

  try {
    const response = await plaidClient.linkTokenCreate({
      user: { client_user_id: user.id },
      client_name: 'Tidewell',
      products: ['auth', 'transactions'] as Products[],
      language: 'en',
      country_codes: ['US'] as CountryCode[],
    });

    return parseStringify({ linkToken: response.data.link_token }) as { linkToken: string };
  } catch (error) {
    console.error('Error creating link token', error);
  }
};

// Link token for Plaid's update mode: the user signs in to their bank again and the login keeps its
// access token and accounts, so nothing needs saving afterwards.
export const createUpdateLinkToken = async ({ bankRecordId }: { bankRecordId: string }) => {
  const user = await getCurrentUser();
  const bank = await getBank({ documentId: bankRecordId });
  if (!user || !bank || bank.userId !== user.id) return undefined;

  try {
    const response = await plaidClient.linkTokenCreate({
      user: { client_user_id: user.id },
      client_name: 'Tidewell',
      access_token: bank.accessToken,
      language: 'en',
      country_codes: ['US'] as CountryCode[],
    });
    return { linkToken: response.data.link_token };
  } catch (error) {
    console.error('Error creating update link token', (error as { response?: { data?: unknown } })?.response?.data ?? error);
  }
};

export const exchangePublicToken = async ({ publicToken }: exchangePublicTokenProps) => {
  const user = await getCurrentUser();
  if (!user) return undefined;

  try {
    const response = await plaidClient.itemPublicTokenExchange({ public_token: publicToken });
    const accessToken = response.data.access_token;
    const itemId = response.data.item_id;

    const accountsResponse = await plaidClient.accountsGet({ access_token: accessToken });
    // Dwolla can only move money from checking and savings. Other depository subtypes (CDs) fail processorTokenCreate.
    const accounts = accountsResponse.data.accounts.filter(
      (account) => account.subtype === 'checking' || account.subtype === 'savings'
    );
    if (accounts.length === 0) throw new Error('No checking or savings account on this login');

    for (const accountData of accounts) {
      // Processor token lets Dwolla move money from this Plaid account.
      const request: ProcessorTokenCreateRequest = {
        access_token: accessToken,
        account_id: accountData.account_id,
        processor: 'dwolla' as ProcessorTokenCreateRequestProcessorEnum,
      };
      const processorTokenResponse = await plaidClient.processorTokenCreate(request);

      const fundingSourceUrl = await addFundingSource({
        dwollaCustomerId: user.dwollaCustomerId,
        processorToken: processorTokenResponse.data.processor_token,
        bankName: accountData.name,
      });
      if (!fundingSourceUrl) throw new Error('Error creating Dwolla funding source');

      // Every Plaid link gives an account new ids, so a re-linked account is recognised by its Dwolla funding source.
      if (await getBankByFundingSourceUrl({ fundingSourceUrl })) continue;

      const bank = await createBankAccount({
        userId: user.id,
        bankId: itemId,
        accountId: accountData.account_id,
        accessToken,
        fundingSourceUrl,
        sharableId: encryptId(accountData.account_id),
      });
      if (!bank) throw new Error('Error saving bank account');
    }

    revalidatePath('/');

    return { publicTokenExchange: 'complete' };
  } catch (error) {
    // Plaid's AxiosError hides the reason; response.data holds error_code and error_message.
    console.error('An error occurred while exchanging the public token:', (error as { response?: { data?: unknown } })?.response?.data ?? error);
  }
};
