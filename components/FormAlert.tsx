import { AlertCircle, MailCheck } from 'lucide-react';

import { cn } from '@/lib/utils';

// Error ("alert") or success ("notice") message under a form; screen readers announce it when it appears.
const FormAlert = ({ message, tone = 'error', className }: { message: string; tone?: 'error' | 'notice'; className?: string }) => {
  if (!message) return null;
  const Icon = tone === 'error' ? AlertCircle : MailCheck;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'text-14 flex items-start gap-3 rounded-lg border p-4',
        tone === 'error'
          ? 'border-destructive/40 bg-destructive-tint text-destructive'
          : 'border-tide-100 bg-tide-25 text-tide-900',
        className
      )}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
};

export default FormAlert;
