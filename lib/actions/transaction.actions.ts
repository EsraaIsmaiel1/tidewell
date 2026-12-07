'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { createTransaction, getBank, getBankByAccountId, getCurrentUser, getUserInfo } from '../data';
import { createTransfer } from '../dwolla';
import { decryptId } from '../utils';

const transferSchema = z.object({
  senderBankId: z.string().uuid(),
  sharableId: z.string().trim().min(8).max(200),
  amount: z
    .string()
    .trim()
    .regex(/^\d{1,7}(\.\d{1,2})?$/, 'Enter an amount like 25.00')
    .refine((value) => Number(value) > 0, 'Enter an amount greater than zero'),
  // The note is optional; history rows need a label, so a blank note becomes "Transfer".
  name: z.string().trim().max(200).transform((note) => note || 'Transfer'),
  email: z.string().trim().email(),
});

type TransferResult = { ok: true } | { error: string };

// The only way to move money. Everything the browser sends is re-checked here,
// because a server action can be called directly with any arguments.
export const transferFunds = async (input: TransferFundsParams): Promise<TransferResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: 'Please sign in again.' };

  const parsed = transferSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Check the transfer details.' };
  const { senderBankId, sharableId, amount, name, email } = parsed.data;

  const senderBank = await getBank({ documentId: senderBankId });
  if (!senderBank || senderBank.userId !== user.id) {
    return { error: 'Choose one of your own bank accounts to send from.' };
  }

  let receiverAccountId: string;
  try {
    receiverAccountId = decryptId(sharableId);
  } catch {
    return { error: 'That sharable ID is not valid.' };
  }

  const receiverBank = await getBankByAccountId({ accountId: receiverAccountId });
  if (!receiverBank) return { error: 'No account matches that sharable ID.' };
  if (receiverBank.id === senderBank.id) return { error: 'Choose a different account to send to.' };

  // Guards against a mistyped sharable ID sending money to a stranger.
  const receiver = await getUserInfo({ userId: receiverBank.userId });
  if (!receiver || receiver.email.toLowerCase() !== email.toLowerCase()) {
    return { error: "The email doesn't match the account for that sharable ID." };
  }

  const value = Number(amount).toFixed(2);

  let transferUrl: string | null | undefined;
  try {
    transferUrl = await createTransfer({
      sourceFundingSourceUrl: senderBank.fundingSourceUrl,
      destinationFundingSourceUrl: receiverBank.fundingSourceUrl,
      amount: value,
    });
  } catch {
    return { error: "We couldn't send this transfer. No money was moved." };
  }
  if (!transferUrl) return { error: "We couldn't send this transfer. No money was moved." };

  const transaction = await createTransaction({
    name,
    amount: value,
    email,
    senderId: user.id,
    senderBankId: senderBank.id,
    receiverId: receiver.id,
    receiverBankId: receiverBank.id,
    transferUrl,
  });

  revalidatePath('/');

  if (!transaction) {
    // The money did move; only the history record failed.
    console.error('Transfer sent but not recorded', transferUrl);
    return { error: "Transfer sent, but we couldn't add it to your history." };
  }

  return { ok: true };
};
