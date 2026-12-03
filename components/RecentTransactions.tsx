'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import BankInfo from './BankInfo';
import { BankTabItem } from './BankTabItem';
import { Pagination } from './Pagination';
import TransactionsTable from './TransactionsTable';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

const ROWS_PER_PAGE = 10;

const RecentTransactions = ({ accounts, transactions = [], bankRecordId, page = 1 }: RecentTransactionsProps) => {
  const router = useRouter();
  const selected = accounts.find((account) => account.bankRecordId === bankRecordId);

  const totalPages = Math.max(1, Math.ceil(transactions.length / ROWS_PER_PAGE));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const pageTransactions = transactions.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE);

  return (
    <section className="recent-transactions" aria-labelledby="recent-transactions-title">
      <header className="flex items-center justify-between">
        <h2 id="recent-transactions-title" className="recent-transactions-label">
          Recent transactions
        </h2>
        <Link href={`/transaction-history?id=${bankRecordId}`} className="view-all-btn">
          View all
        </Link>
      </header>

      {/* The selected bank lives in the URL (?id=), so the server loads its transactions. */}
      <Tabs
        value={bankRecordId}
        onValueChange={(value) => router.push(`/?id=${value}`, { scroll: false })}
        className="w-full"
      >
        <TabsList className="recent-transactions-tablist h-auto justify-start bg-transparent p-0">
          {accounts.map((account) => (
            <TabsTrigger
              key={account.bankRecordId}
              value={account.bankRecordId}
              className="rounded-none p-0 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              <BankTabItem account={account} bankRecordId={bankRecordId} />
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={bankRecordId} className="space-y-4">
          {selected && <BankInfo account={selected} bankRecordId={bankRecordId} type="full" />}

          {pageTransactions.length > 0 ? (
            <TransactionsTable transactions={pageTransactions} />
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
        </TabsContent>
      </Tabs>
    </section>
  );
};

export default RecentTransactions;
