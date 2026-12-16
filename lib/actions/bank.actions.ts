"use server";

import { CountryCode } from "plaid";


import { parseStringify } from "../utils";

import { revalidatePath } from "next/cache";

import {
  countBanksForItem,
  deleteBank,
  getBank,
  getBanks,
  getCurrentUser,
  getTransactionsByBankId,
  hasPendingTransfers,
  updateTransactionStatus,
} from "../data";
import { getTransferStatus, removeFundingSource } from "../dwolla";
import { plaidClient } from "../plaid";

// Server actions: each reads only the signed-in user's banks. Plaid helpers below are not exported.

// Get multiple bank accounts
export const getAccounts = async () => {
  try {
    const user = await getCurrentUser();
    if (!user) return undefined;

    const banks = await getBanks({ userId: user.id });

    // A bank whose login expired is left out of `data` and listed in `reconnect` (once per Plaid login),
    // so the other banks still load and the user can fix the expired one.
    const reconnect: ReconnectBank[] = [];
    const results = await Promise.all(
      banks.map(async (bank: Bank) => {
        try {
          return await getAccountSummary(bank);
        } catch (error) {
          if (plaidErrorCode(error) !== "ITEM_LOGIN_REQUIRED") throw error;
          if (!reconnect.some((r) => r.itemId === bank.bankId)) {
            reconnect.push({ itemId: bank.bankId, bankRecordId: bank.id, institutionName: "" });
          }
          return null;
        }
      })
    );
    const accounts = results.filter((account) => account !== null);
    await Promise.all(
      reconnect.map(async (r) => {
        r.institutionName = await getInstitutionName(banks.find((b) => b.id === r.bankRecordId)!.accessToken);
      })
    );

    const totalBanks = accounts.length;
    const totalCurrentBalance = accounts.reduce((total, account) => {
      return total + account.currentBalance;
    }, 0);

    return parseStringify({ data: accounts, totalBanks, totalCurrentBalance, reconnect });
  } catch (error) {
    console.error("An error occurred while getting the accounts:", error);
  }
};

// Get one bank account
export const getAccount = async ({ bankRecordId }: getAccountProps) => {
  try {
    // get bank from db
    const user = await getCurrentUser();
    const bank = await getBank({ documentId: bankRecordId });
    // Same answer for "doesn't exist" and "not yours", so ids can't be probed.
    if (!user || !bank || bank.userId !== user.id) throw new Error('Bank not found');

    // get account info from plaid
    const accountsResponse = await plaidClient.accountsGet({
      access_token: bank.accessToken,
    });
    const accountData = findAccount(accountsResponse.data.accounts, bank.accountId);

    // get transfer transactions from supabase
    const transferTransactionsData = await getTransactionsByBankId({
      bankId: bank.id,
    });

    const transferRows = await Promise.all(transferTransactionsData.documents.map(refreshTransferStatus));

    const transferTransactions = transferRows.map(
      (transferData: Transaction) => ({
        id: transferData.id,
        name: transferData.name!,
        amount: Number(transferData.amount),
        date: transferData.createdAt,
        paymentChannel: transferData.channel,
        category: transferData.category,
        type: transferData.senderBankId === bank.id ? "debit" : "credit",
        status: TRANSFER_STATUS_LABELS[transferData.status] ?? "Processing",
      })
    );

    // get institution info from plaid
    const institution = await getInstitution({
      institutionId: accountsResponse.data.item.institution_id!,
    });

    const transactions = (await getTransactions({
      accessToken: bank.accessToken,
      accountId: bank.accountId,
    })) ?? [];

    const account = {
      id: accountData.account_id,
      availableBalance: accountData.balances.available!,
      currentBalance: accountData.balances.current!,
      institutionId: institution.institution_id,
      name: accountData.name,
      officialName: accountData.official_name,
      mask: accountData.mask!,
      type: accountData.type as string,
      subtype: accountData.subtype! as string,
      bankRecordId: bank.id,
    };

    // sort transactions by date such that the most recent transaction is first
      const allTransactions = [...transactions, ...transferTransactions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return parseStringify({
      data: account,
      transactions: allTransactions,
    });
  } catch (error) {
    console.error("An error occurred while getting the account:", error);
  }
};

// Unlink one bank account: stop Dwolla using it, delete its row, and end the Plaid login once no row needs it.
export const unlinkBank = async ({ bankRecordId }: { bankRecordId: string }): Promise<{ error?: string }> => {
  const user = await getCurrentUser();
  const bank = await getBank({ documentId: bankRecordId });
  if (!user || !bank || bank.userId !== user.id) return { error: "Bank not found." };

  try {
    // A transfer still in flight needs its funding source until Dwolla settles it.
    if (await hasPendingTransfers({ bankId: bank.id })) {
      return { error: "This bank has a transfer still processing. Try again once it finishes." };
    }

    // Dwolla first: if it fails nothing has changed yet, so the user can simply retry.
    await removeFundingSource(bank.fundingSourceUrl);
    await deleteBank({ id: bank.id });
  } catch (error) {
    console.error("Could not unlink bank", error);
    return { error: "We couldn't remove this bank. Try again in a minute." };
  }

  // The login can hold other accounts the user kept; only revoke the access token when none are left.
  if ((await countBanksForItem({ bankId: bank.bankId }).catch(() => 1)) === 0) {
    try {
      await plaidClient.itemRemove({ access_token: bank.accessToken });
    } catch (error) {
      // The bank is already gone for the user; a leftover Plaid login only costs us, so log it.
      console.error("Could not remove Plaid item", (error as { response?: { data?: unknown } })?.response?.data ?? error);
    }
  }

  revalidatePath("/", "layout");
  return {};
};

// One bank row's balance card details, from Plaid.
const getAccountSummary = async (bank: Bank) => {
  const accountsResponse = await plaidClient.accountsGet({ access_token: bank.accessToken });
  const accountData = findAccount(accountsResponse.data.accounts, bank.accountId);
  const institution = await getInstitution({ institutionId: accountsResponse.data.item.institution_id! });

  return {
    id: accountData.account_id,
    availableBalance: accountData.balances.available!,
    currentBalance: accountData.balances.current!,
    institutionId: institution.institution_id,
    name: accountData.name,
    officialName: accountData.official_name,
    mask: accountData.mask!,
    type: accountData.type as string,
    subtype: accountData.subtype! as string,
    bankRecordId: bank.id,
    sharableId: bank.sharableId,
  };
};

// Plaid's AxiosError keeps the reason in response.data.error_code.
const plaidErrorCode = (error: unknown) =>
  (error as { response?: { data?: { error_code?: string } } })?.response?.data?.error_code;

// /item/get still answers for a login that needs reconnecting, so the banner can name the bank.
const getInstitutionName = async (accessToken: string) => {
  try {
    const { data } = await plaidClient.itemGet({ access_token: accessToken });
    const institution = data.item.institution_id && (await getInstitution({ institutionId: data.item.institution_id }));
    return institution?.name ?? "Your bank";
  } catch {
    return "Your bank";
  }
};

// One Plaid login can hold several accounts; each bank row stores which one it is.
const findAccount = <T extends { account_id: string }>(accounts: T[], accountId: string) => {
  const account = accounts.find((a) => a.account_id === accountId);
  if (!account) throw new Error("Linked account is no longer available at the bank");
  return account;
};

// Dwolla transfer statuses, as shown in the Status column.
const TRANSFER_STATUS_LABELS: Record<string, string> = {
  pending: "Processing",
  processed: "Success",
  failed: "Failed",
  cancelled: "Cancelled",
};

// Asks Dwolla about transfers still pending and saves any change, so a failed transfer never shows as Success.
// shortcut: checks on page load only; add Dwolla webhooks if statuses must update without a visit.
const refreshTransferStatus = async (transaction: Transaction): Promise<Transaction> => {
  if (transaction.status !== "pending" || !transaction.transferUrl) return transaction;
  try {
    const status = await getTransferStatus(transaction.transferUrl);
    if (status && status !== transaction.status) {
      await updateTransactionStatus({ id: transaction.id, status });
      return { ...transaction, status };
    }
  } catch (error) {
    console.error("Could not refresh transfer status", error);
  }
  return transaction;
};

// Get bank info
const getInstitution = async ({
  institutionId,
}: getInstitutionProps) => {
  try {
    const institutionResponse = await plaidClient.institutionsGetById({
      institution_id: institutionId,
      country_codes: ["US"] as CountryCode[],
    });

    const intitution = institutionResponse.data.institution;

    return parseStringify(intitution);
  } catch (error) {
    console.error("An error occurred while getting the accounts:", error);
  }
};

// Get transactions
const getTransactions = async ({
  accessToken,
  accountId,
}: getTransactionsProps) => {
  let hasMore = true;
  let cursor: string | undefined;
  const transactions: Partial<Transaction>[] = [];

  try {
    // Page through updates; without the cursor every call returns the first page and the loop never ends.
    while (hasMore) {
      const response = await plaidClient.transactionsSync({
        access_token: accessToken,
        cursor,
      });

      const data = response.data;

      // One Plaid login can hold several accounts; keep only this bank row's account.
      transactions.push(...data.added.filter((transaction) => transaction.account_id === accountId).map((transaction) => ({
        id: transaction.transaction_id,
        name: transaction.name,
        paymentChannel: transaction.payment_channel,
        // Plaid reports money leaving the account as a positive amount.
        type: transaction.amount > 0 ? "debit" : "credit",
        accountId: transaction.account_id,
        amount: Math.abs(transaction.amount),
        pending: transaction.pending,
        status: transaction.pending ? "Processing" : "Success",
        category: transaction.category?.[0] ?? "Other",
        date: transaction.date,
        image: transaction.logo_url ?? "",
      })));

      hasMore = data.has_more;
      cursor = data.next_cursor;
    }

    return parseStringify(transactions);
  } catch (error) {
    console.error("An error occurred while getting the accounts:", error);
  }
};