import { formatAmount, removeSpecialCharacters } from '@/lib/utils';

// Plaid sends dates as YYYY-MM-DD; new Date() would read that as UTC midnight and shift it a day in the Americas.
const toLocalDate = (value: string) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00` : value);

const dayLabel = (date: Date) => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  });
};

// Bank names arrive in capitals ("INTRST PYMNT"); title case is easier to scan. Notes people typed stay as written.
const displayName = (value: string) => {
  const name = removeSpecialCharacters(value).trim();
  return name === name.toUpperCase() ? name.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()) : name;
};

// Success is the normal case, so only the exceptions get a label.
const STATUS_STYLES: Record<string, string> = {
  Processing: 'bg-gray-100 text-gray-700',
  Failed: 'bg-destructive-tint text-destructive',
  Cancelled: 'bg-gray-100 text-gray-700',
};

const TransactionsTable = ({ transactions }: TransactionTableProps) => {
  // Transactions arrive newest first, so grouping keeps that order.
  const days = new Map<string, Transaction[]>();
  for (const transaction of transactions) {
    const label = dayLabel(toLocalDate(transaction.date));
    days.set(label, [...(days.get(label) ?? []), transaction]);
  }

  return (
    <div className="flex flex-col gap-6">
      {[...days].map(([label, dayTransactions]) => (
        <section key={label} aria-label={label}>
          <h3 className="text-12 mb-2 px-1 font-semibold uppercase tracking-wide text-gray-600">{label}</h3>
          <ul className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200">
            {dayTransactions.map((t) => {
              const name = displayName(t.name);
              const isCredit = t.type === 'credit';
              const details = [t.category, t.paymentChannel !== 'other' && t.paymentChannel]
                .filter(Boolean)
                .join(' · ');

              return (
                <li key={t.id} className="flex items-center gap-4 px-4 py-3">
                  <div
                    aria-hidden="true"
                    className="flex-center text-14 size-10 shrink-0 rounded-full bg-tide-50 font-semibold text-tide-700"
                  >
                    {name.charAt(0)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-14 truncate font-semibold text-gray-900">{name}</p>
                    <p className="text-12 truncate capitalize text-gray-600">{details}</p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {/* Plain strings, not cn(): tailwind-merge reads the custom text-14 size as a color and drops it. */}
                    <p className={`text-14 font-semibold tabular-nums ${isCredit ? 'text-success-700' : 'text-gray-900'}`}>
                      <span className="sr-only">{isCredit ? 'Received ' : 'Spent '}</span>
                      <span aria-hidden="true">{isCredit ? '+' : '−'}</span>
                      {formatAmount(t.amount)}
                    </p>
                    {STATUS_STYLES[t.status] && (
                      <span className={`text-12 rounded-full px-2 font-medium ${STATUS_STYLES[t.status]}`}>
                        {t.status === 'Processing' ? 'Pending' : t.status}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
};

export default TransactionsTable;
