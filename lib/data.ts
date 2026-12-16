import 'server-only';

import {
  BANK_COLUMNS,
  TRANSACTION_COLUMNS,
  USER_COLUMNS,
  createAdminClient,
  createSessionClient,
} from './supabase';

// Server-only data access. Nothing here is a server action, so the browser can't call it directly;
// the actions in lib/actions decide who may see what before calling these.

export const getUserInfo = async ({ userId }: getUserInfoProps): Promise<User | null> => {
  const { data, error } = await createAdminClient()
    .from('users')
    .select(USER_COLUMNS)
    .eq('id', userId)
    .maybeSingle();

  if (error) console.error('Error getting user info', error);
  return (data as unknown as User) ?? null;
};

// The signed-in user's profile, from the session cookie. Never trust a user id sent by the browser.
export const getCurrentUser = async (): Promise<User | null> => {
  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user ? getUserInfo({ userId: user.id }) : null;
};

export const createBankAccount = async ({
  userId,
  bankId,
  accountId,
  accessToken,
  fundingSourceUrl,
  sharableId,
}: createBankAccountProps): Promise<Bank | undefined> => {
  const { data, error } = await createAdminClient()
    .from('banks')
    .insert({
      user_id: userId,
      bank_id: bankId,
      account_id: accountId,
      access_token: accessToken,
      funding_source_url: fundingSourceUrl,
      sharable_id: sharableId,
    })
    .select(BANK_COLUMNS)
    .single();

  if (error) console.error('Error creating bank account', error);
  return (data as unknown as Bank) ?? undefined;
};

export const getBanks = async ({ userId }: getBanksProps): Promise<Bank[]> => {
  const { data, error } = await createAdminClient().from('banks').select(BANK_COLUMNS).eq('user_id', userId);

  if (error) console.error('Error getting banks', error);
  return (data as unknown as Bank[]) ?? [];
};

export const getBank = async ({ documentId }: getBankProps): Promise<Bank | null> => {
  const { data, error } = await createAdminClient()
    .from('banks')
    .select(BANK_COLUMNS)
    .eq('id', documentId)
    .maybeSingle();

  if (error) console.error('Error getting bank', error);
  return (data as unknown as Bank) ?? null;
};

export const getBankByAccountId = async ({ accountId }: getBankByAccountIdProps): Promise<Bank | null> => {
  const { data, error } = await createAdminClient()
    .from('banks')
    .select(BANK_COLUMNS)
    .eq('account_id', accountId)
    .maybeSingle();

  if (error) console.error('Error getting bank by account id', error);
  return (data as unknown as Bank) ?? null;
};

export const getBankByFundingSourceUrl = async ({ fundingSourceUrl }: { fundingSourceUrl: string }): Promise<Bank | null> => {
  const { data, error } = await createAdminClient()
    .from('banks')
    .select(BANK_COLUMNS)
    .eq('funding_source_url', fundingSourceUrl)
    .maybeSingle();

  if (error) console.error('Error getting bank by funding source', error);
  return (data as unknown as Bank) ?? null;
};

export const createTransaction = async (transaction: CreateTransactionProps) => {
  const { data, error } = await createAdminClient()
    .from('transactions')
    .insert({
      name: transaction.name,
      amount: transaction.amount,
      email: transaction.email,
      sender_id: transaction.senderId,
      sender_bank_id: transaction.senderBankId,
      receiver_id: transaction.receiverId,
      receiver_bank_id: transaction.receiverBankId,
      transfer_url: transaction.transferUrl,
    })
    .select(TRANSACTION_COLUMNS)
    .single();

  if (error) console.error('Error creating transaction', error);
  return (data as unknown as Transaction) ?? undefined;
};

export const updateTransactionStatus = async ({ id, status }: { id: string; status: string }) => {
  const { error } = await createAdminClient().from('transactions').update({ status }).eq('id', id);
  if (error) console.error('Error updating transaction status', error);
};

export const getTransactionsByBankId = async ({ bankId }: getTransactionsByBankIdProps) => {
  const { data, error } = await createAdminClient()
    .from('transactions')
    .select(TRANSACTION_COLUMNS)
    .or(`sender_bank_id.eq.${bankId},receiver_bank_id.eq.${bankId}`);

  if (error) console.error('Error getting transactions', error);
  const documents = (data as unknown as Transaction[]) ?? [];
  return { total: documents.length, documents };
};

// Deletes a bank row. Transfers keep their rows; this side's bank id is set to null (migration 0003).
export const deleteBank = async ({ id }: { id: string }) => {
  const { error } = await createAdminClient().from('banks').delete().eq('id', id);
  if (error) throw error;
};

// How many bank rows still use a Plaid login (one login can hold several accounts).
export const countBanksForItem = async ({ bankId }: { bankId: string }) => {
  const { count, error } = await createAdminClient()
    .from('banks')
    .select('id', { count: 'exact', head: true })
    .eq('bank_id', bankId);
  if (error) throw error;
  return count ?? 0;
};

export const hasPendingTransfers = async ({ bankId }: { bankId: string }) => {
  const { count, error } = await createAdminClient()
    .from('transactions')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'pending')
    .or(`sender_bank_id.eq.${bankId},receiver_bank_id.eq.${bankId}`);
  if (error) throw error;
  return (count ?? 0) > 0;
};
