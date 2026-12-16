import type { Metadata } from 'next';

import HeaderBox from '@/components/HeaderBox';
import LinkBankPrompt from '@/components/LinkBankPrompt';
import PaymentTransferForm from '@/components/PaymentTransferForm';
import ReconnectBanks from '@/components/ReconnectBanks';
import { getAccounts } from '@/lib/actions/bank.actions';

export const metadata: Metadata = { title: 'Transfer funds' };

const Transfer = async () => {
  const accounts = await getAccounts();
  const accountsData: Account[] = accounts?.data ?? [];

  return (
    <section className="payment-transfer w-full">
      <HeaderBox
        title="Transfer funds"
        subtext="Send money to another Tidewell account using its sharable ID."
      />

      <section className="flex size-full flex-col gap-5 pt-5">
        <ReconnectBanks banks={accounts?.reconnect} />
        {!accounts ? (
          <p role="alert" className="text-16 rounded-xl border border-gray-200 p-6 text-destructive">
            We couldn&apos;t load your accounts. Try again in a minute.
          </p>
        ) : accountsData.length === 0 ? (
          accounts.reconnect.length === 0 && <LinkBankPrompt text="Connect a bank account before you send money." />
        ) : (
          <PaymentTransferForm accounts={accountsData} />
        )}
      </section>
    </section>
  );
};

export default Transfer;
