'use client';

import { Check, Copy as CopyIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from './ui/button';

const Copy = ({ title }: { title: string }) => {
  const [hasCopied, setHasCopied] = useState(false);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(title);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2000);
  };

  return (
    <Button
      type="button"
      className="mt-3 flex max-w-[320px] gap-4"
      variant="secondary"
      onClick={copyToClipboard}
      aria-label={`Copy sharable ID ${title}`}
    >
      <span className="line-clamp-1 w-full max-w-full text-xs font-medium text-black-2">{title}</span>
      {hasCopied ? (
        <Check className="mr-2 size-4" aria-hidden="true" />
      ) : (
        <CopyIcon className="mr-2 size-4" aria-hidden="true" />
      )}
      <span className="sr-only" aria-live="polite">
        {hasCopied ? 'Copied' : ''}
      </span>
    </Button>
  );
};

export default Copy;
