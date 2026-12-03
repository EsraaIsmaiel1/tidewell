import { cn } from '@/lib/utils';

// Label for one bank tab. Selecting the tab is handled by the Tabs in RecentTransactions.
export const BankTabItem = ({ account, bankRecordId }: BankTabItemProps) => {
  const isActive = bankRecordId === account?.bankRecordId;

  return (
    <span
      className={cn('banktab-item', {
        'border-tide-600': isActive,
        'border-transparent': !isActive,
      })}
    >
      <span
        className={cn('text-16 line-clamp-1 flex-1 font-medium text-gray-500', {
          'text-tide-700': isActive,
        })}
      >
        {account.name}
      </span>
    </span>
  );
};
