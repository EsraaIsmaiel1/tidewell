'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { PlaidLinkOnSuccess, usePlaidLink } from 'react-plaid-link';

import { createLinkToken, exchangePublicToken } from '@/lib/actions/user.actions';
import { Button } from './ui/button';

const PlaidLink = ({ variant }: PlaidLinkProps) => {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [isLinking, setIsLinking] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    createLinkToken().then((data) => {
      if (data?.linkToken) setToken(data.linkToken);
      else setErrorMessage("We couldn't reach Plaid. Try again in a minute.");
    });
  }, []);

  const onSuccess = useCallback<PlaidLinkOnSuccess>(
    async (publicToken) => {
      if (!publicToken) return;
      setIsLinking(true);
      setErrorMessage('');

      // The server links the bank to the signed-in user; no user data is sent from here.
      const result = await exchangePublicToken({ publicToken });

      setIsLinking(false);
      if (result) router.push('/');
      else setErrorMessage("We couldn't connect that bank. If it's already linked, you'll see it on Home.");
    },
    [router]
  );

  const { open, ready } = usePlaidLink({ token, onSuccess });
  const disabled = !ready || isLinking;
  const label = isLinking ? 'Connecting…' : 'Connect bank';

  return (
    <div className="flex flex-col gap-2">
      {variant === 'primary' ? (
        <Button onClick={() => open()} disabled={disabled} className="plaidlink-primary">
          {label}
        </Button>
      ) : variant === 'ghost' ? (
        <Button onClick={() => open()} disabled={disabled} variant="ghost" className="plaidlink-ghost">
          <Image src="/icons/connect-bank.svg" alt="" width={24} height={24} className="icon-adaptive" />
          <span className="hidden text-[16px] font-semibold text-black-2 xl:block">{label}</span>
          <span className="sr-only xl:hidden">{label}</span>
        </Button>
      ) : (
        <Button onClick={() => open()} disabled={disabled} className="plaidlink-default">
          <Image src="/icons/connect-bank.svg" alt="" width={24} height={24} className="icon-adaptive" />
          <span className="text-[16px] font-semibold text-black-2">{label}</span>
        </Button>
      )}
      {errorMessage && (
        <p role="alert" className="text-14 text-destructive">
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default PlaidLink;
