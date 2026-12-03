'use server';

import { CountryCode, ProcessorTokenCreateRequest, ProcessorTokenCreateRequestProcessorEnum, Products } from 'plaid';
import { revalidatePath } from 'next/cache';

import { USER_COLUMNS, createAdminClient, createSessionClient } from '../supabase';
import { createBankAccount, getCurrentUser, getUserInfo } from '../data';
import { encryptId, extractCustomerIdFromUrl, parseStringify } from '../utils';
import { plaidClient } from '../plaid';
import { addFundingSource, createDwollaCustomer } from '../dwolla';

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
}: SignUpParams): Promise<User | { error: string }> => {
  const { email, firstName, lastName, address1, city, state, postalCode, dateOfBirth } = userData;
  const supabase = await createSessionClient();
  const admin = createAdminClient();

  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: error.message };
  if (!data.user) return { error: 'Error creating user' };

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
    if (!data.session) return { error: 'Check your email to confirm your account, then sign in.' };

    return newUser as unknown as User;
  } catch (error) {
    console.error('Error signing up', error);
    // Roll back the auth user so the same email can sign up again.
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: (error as { message?: string })?.message || 'Error signing up' };
  }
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
      products: ['auth'] as Products[],
      language: 'en',
      country_codes: ['US'] as CountryCode[],
    });

    return parseStringify({ linkToken: response.data.link_token }) as { linkToken: string };
  } catch (error) {
    console.error('Error creating link token', error);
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
    const accountData = accountsResponse.data.accounts[0];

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

    const bank = await createBankAccount({
      userId: user.id,
      bankId: itemId,
      accountId: accountData.account_id,
      accessToken,
      fundingSourceUrl,
      sharableId: encryptId(accountData.account_id),
    });
    // account_id is unique, so linking the same account twice fails here.
    if (!bank) throw new Error('Error saving bank account');

    revalidatePath('/');

    return { publicTokenExchange: 'complete' };
  } catch (error) {
    console.error('An error occurred while exchanging the public token:', error);
  }
};
