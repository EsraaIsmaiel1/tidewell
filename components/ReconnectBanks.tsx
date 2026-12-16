'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { usePlaidLink } from 'react-plaid-link';

import { createUpdateLinkToken } from '@/lib/actions/user.actions';
import FormAlert from './FormAlert';
import { Button } from './ui/button';

// One row per bank login that expired. Reconnect opens Plaid in update mode; the login keeps its accounts.
const ReconnectRow = ({ bank }: { bank: ReconnectBank }) => {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const { open, ready } = usePlaidLink({
    token,
    onSuccess: () => {
      setBusy(true);
      router.refresh();
    },
    onExit: (err) => {
      setBusy(false);
      if (err) setError("We couldn't reconnect to your bank. Try again in a minute.");
    },
  });

  // The token is only made when asked for, then Plaid opens as soon as it has loaded it.
  useEffect(() => {
    if (token && ready) open();
  }, [token, ready, open]);

  const reconnect = async () => {
    setError('');
    if (token && ready) return open();
    setBusy(true);
    const result = await createUpdateLinkToken({ bankRecordId: bank.bankRecordId });
    if (result?.linkToken) setToken(result.linkToken);
    else {
      setBusy(false);
      setError("We couldn't reach Plaid. Try again in a minute.");
    }
  };

  return (
    <li className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-14 text-gray-700">
          <span className="font-semibold">{bank.institutionName}</span> needs you to sign in again before we can show
          its balances or move money.
        </p>
        <Button type="button" onClick={reconnect} disabled={busy} aria-label={`Reconnect ${bank.institutionName}`}>
          {busy ? 'Reconnecting…' : 'Reconnect'}
        </Button>
      </div>
      <FormAlert message={error} />
    </li>
  );
};

const ReconnectBanks = ({ banks }: { banks?: ReconnectBank[] }) => {
  if (!banks?.length) return null;

  return (
    <section aria-labelledby="reconnect-heading" className="flex flex-col gap-3 rounded-xl border border-tide-100 bg-tide-25 p-5">
      <h2 id="reconnect-heading" className="text-16 font-semibold text-gray-900">
        {banks.length === 1 ? 'A bank needs reconnecting' : 'Some banks need reconnecting'}
      </h2>
      <ul className="flex flex-col gap-3">
        {banks.map((bank) => (
          <ReconnectRow key={bank.itemId} bank={bank} />
        ))}
      </ul>
    </section>
  );
};

export default ReconnectBanks;
