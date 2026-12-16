import type { Metadata } from 'next';

import { BankDropdown } from '@/components/BankDropdown';
import HeaderBox from '@/components/HeaderBox';
import LinkBankPrompt from '@/components/LinkBankPrompt';
import ReconnectBanks from '@/components/ReconnectBanks';
import { Pagination } from '@/components/Pagination';
import TransactionsTable from '@/components/TransactionsTable';
import { getAccount, getAccounts } from '@/lib/actions/bank.actions';
import { formatAmount, paginate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Transaction history' };

const TransactionHistory = async ({ searchParams }: SearchParamProps) => {
  const { id, page } = await searchParams;

  const accounts = await getAccounts();
  const accountsData: Account[] = accounts?.data ?? [];

  // Only ever show one of the user's own banks, whatever ?id= says.
  const selected = accountsData.find((account) => account.bankRecordId === id) ?? accountsData[0];
  const account = selected ? await getAccount({ bankRecordId: selected.bankRecordId }) : undefined;
  const details: Account | undefined = account?.data;
  const { pageItems, totalPages, currentPage } = paginate<Transaction>(account?.transactions ?? [], Number(page));

  return (
    <div className="transactions">
      <div className="transactions-header">
        <HeaderBox title="Transaction history" subtext="Every transaction on one of your bank accounts." />
        {selected && accountsData.length > 1 && (
          <div className="flex flex-col gap-2">
            <span className="text-14 font-medium text-gray-700" aria-hidden="true">
              Bank account
            </span>
            <BankDropdown accounts={accountsData} selectedId={selected.bankRecordId} />
          </div>
        )}
      </div>

      <ReconnectBanks banks={accounts?.reconnect} />

      {!accounts ? (
        <p role="alert" className="text-16 rounded-xl border border-gray-200 p-6 text-destructive">
          We couldn&apos;t load your accounts. Try again in a minute.
        </p>
      ) : !selected ? (
        accounts.reconnect.length === 0 && <LinkBankPrompt text="Connect a bank account to see its transactions here." />
      ) : !details ? (
        <p role="alert" className="text-16 rounded-xl border border-gray-200 p-6 text-destructive">
          We couldn&apos;t load this account from your bank. Try again in a minute.
        </p>
      ) : (
        <div className="space-y-6">
          <div className="transactions-account">
            <div className="flex flex-col gap-2">
              <h2 className="text-18 font-bold text-white">{details.name}</h2>
              {details.officialName && <p className="text-14 text-white">{details.officialName}</p>}
              <p className="text-14 font-semibold tracking-[1.1px] text-white">
                <span aria-hidden="true">●●●● ●●●● ●●●● </span>
                <span className="sr-only">Account ending in </span>
                {details.mask}
              </p>
            </div>
            <div className="transactions-account-balance">
              <p className="text-14">Current balance</p>
              <p className="text-24 text-center font-bold">{formatAmount(details.currentBalance)}</p>
            </div>
          </div>

          <section className="flex w-full flex-col gap-6" aria-label="Transactions">
            {pageItems.length > 0 ? (
              <TransactionsTable transactions={pageItems} />
            ) : (
              <p className="text-14 rounded-xl border border-gray-200 p-6 text-center text-gray-600">
                No transactions on this account yet.
              </p>
            )}
            {totalPages > 1 && (
              <div className="my-4 w-full">
                <Pagination totalPages={totalPages} page={currentPage} />
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
