import type { Metadata } from 'next';

import BankCard from '@/components/BankCard';
import HeaderBox from '@/components/HeaderBox';
import LinkBankPrompt from '@/components/LinkBankPrompt';
import PlaidLink from '@/components/PlaidLink';
import ReconnectBanks from '@/components/ReconnectBanks';
import UnlinkBankButton from '@/components/UnlinkBankButton';
import { getAccounts } from '@/lib/actions/bank.actions';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import { redirect } from 'next/navigation';

export const metadata: Metadata = { title: 'My banks' };

const MyBanks = async () => {
  const loggedIn = await getLoggedInUser();
  if (!loggedIn) redirect('/sign-in');

  const accounts = await getAccounts();
  const accountsData: Account[] = accounts?.data ?? [];

  return (
    <section className="flex w-full">
      <div className="my-banks">
        <HeaderBox
          title="My bank accounts"
          subtext="Your linked banks. Share a card's ID so other Tidewell users can send you money."
        />

        <ReconnectBanks banks={accounts?.reconnect} />

        {!accounts ? (
          <p role="alert" className="text-16 rounded-xl border border-gray-200 p-6 text-destructive">
            We couldn&apos;t load your accounts. Try again in a minute.
          </p>
        ) : accountsData.length === 0 ? (
          // Every bank needs reconnecting: the banner above covers it.
          accounts.reconnect.length === 0 && (
            <LinkBankPrompt text="Connect a bank account to see it here and get an ID others can send money to." />
          )
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="header-2">Your cards</h2>
              <PlaidLink />
            </div>
            <ul className="flex flex-wrap gap-6" role="list">
              {accountsData.map((account) => (
                <li key={account.bankRecordId}>
                  <BankCard account={account} userName={loggedIn.name} />
                  <UnlinkBankButton bankRecordId={account.bankRecordId} label={`${account.name} ending in ${account.mask}`} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};

export default MyBanks;
