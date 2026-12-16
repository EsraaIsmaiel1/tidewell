'use client';

import { useEffect, useRef, useState, useTransition } from 'react';

import { unlinkBank } from '@/lib/actions/bank.actions';
import { Button } from './ui/button';

// Two-step remove: the first click asks, the second removes. Focus starts on "Keep it", the safe choice.
const UnlinkBankButton = ({ bankRecordId, label }: { bankRecordId: string; label: string }) => {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();
  const keepRef = useRef<HTMLButtonElement>(null);
  const removeRef = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);

  useEffect(() => {
    if (confirming) keepRef.current?.focus();
    else if (wasConfirming.current) removeRef.current?.focus();
    wasConfirming.current = confirming;
  }, [confirming]);

  const remove = () =>
    startTransition(async () => {
      const result = await unlinkBank({ bankRecordId });
      // On success the page re-renders without this card, so there is nothing more to do here.
      if (result.error) {
        setError(result.error);
        setConfirming(false);
      }
    });

  return (
    <div className="mt-3 max-w-[320px]">
      {confirming ? (
        <div role="group" aria-label={`Remove ${label}`} className="flex flex-col gap-2">
          <p className="text-14 text-gray-700">
            Remove {label}? You won&apos;t be able to send or receive money with it. Past transfers stay in the
            other person&apos;s history.
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="destructive" onClick={remove} disabled={pending}>
              {pending ? 'Removing…' : 'Remove bank'}
            </Button>
            <Button ref={keepRef} type="button" variant="outline" onClick={() => setConfirming(false)} disabled={pending}>
              Keep it
            </Button>
          </div>
        </div>
      ) : (
        <Button
          ref={removeRef}
          type="button"
          variant="ghost"
          className="text-destructive hover:text-destructive"
          onClick={() => {
            setError('');
            setConfirming(true);
          }}
          aria-label={`Remove ${label}`}
        >
          Remove bank
        </Button>
      )}
      {error && (
        <p role="alert" className="text-14 mt-2 text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

export default UnlinkBankButton;
