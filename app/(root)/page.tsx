import HeaderBox from '@/components/HeaderBox';
import LinkBankPrompt from '@/components/LinkBankPrompt';
import ReconnectBanks from '@/components/ReconnectBanks';
import RecentTransactions from '@/components/RecentTransactions';
import RightSidebar from '@/components/RightSidebar';
import TotalBalanceBox from '@/components/TotalBalanceBox';
import { getAccount, getAccounts } from '@/lib/actions/bank.actions';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import { redirect } from 'next/navigation';

const Home = async ({ searchParams }: SearchParamProps) => {
  const { id, page } = await searchParams;
  const currentPage = Number(page) || 1;

  const loggedIn = await getLoggedInUser();
  if (!loggedIn) redirect('/sign-in');

  const accounts = await getAccounts();
  const accountsData: Account[] = accounts?.data ?? [];

  // Only ever show one of the user's own banks, whatever ?id= says.
  const selected = accountsData.find((account) => account.bankRecordId === id) ?? accountsData[0];
  const account = selected ? await getAccount({ bankRecordId: selected.bankRecordId }) : undefined;
  const transactions: Transaction[] = account?.transactions ?? [];

  return (
    <section className="home">
      <div className="home-content">
        <header className="home-header">
          <HeaderBox
            type="greeting"
            title="Welcome"
            user={loggedIn.firstName || loggedIn.name}
            subtext="Here's where your money stands today."
          />
          {accountsData.length > 0 && (
            <TotalBalanceBox
              accounts={accountsData}
              totalBanks={accounts.totalBanks}
              totalCurrentBalance={accounts.totalCurrentBalance}
            />
          )}
        </header>

        <ReconnectBanks banks={accounts?.reconnect} />

        {!accounts ? (
          <p role="alert" className="text-16 rounded-xl border border-gray-200 p-6 text-destructive">
            We couldn&apos;t load your accounts. Try again in a minute.
          </p>
        ) : !selected ? (
          // Every bank needs reconnecting: the banner above says so, "link your first bank" would be wrong.
          accounts.reconnect.length === 0 && (
            <LinkBankPrompt text="Connect a bank account to see your balances and recent transactions here." />
          )
        ) : (
          <RecentTransactions
            accounts={accountsData}
            transactions={transactions}
            bankRecordId={selected.bankRecordId}
            page={currentPage}
          />
        )}
      </div>

      <RightSidebar user={loggedIn} transactions={transactions} banks={accountsData.slice(0, 2)} />
    </section>
  );
};

export default Home;
