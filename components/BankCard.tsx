import { formatAmount } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import Copy from './Copy';

const BankCard = ({ account, userName, showBalance = true }: CreditCardProps) => {
  return (
    <div className="flex flex-col">
      <Link href={`/transaction-history?id=${account.bankRecordId}`} className="bank-card">
        <div className="bank-card_content">
          <div>
            <p className="text-16 font-semibold text-white">{account.name || userName}</p>
            {showBalance && (
              <p className="font-display font-black text-white">{formatAmount(account.currentBalance)}</p>
            )}
          </div>

          <article className="flex flex-col gap-2">
            <div className="flex justify-between">
              <p className="text-12 font-semibold text-white">{userName}</p>
              <p className="text-12 font-semibold text-white" aria-label="Expiry date hidden">●● / ●●</p>
            </div>
            <p className="text-14 font-semibold tracking-[1.1px] text-white">
              <span aria-hidden="true">●●●● ●●●● ●●●● </span>
              <span className="sr-only">Card ending in </span>
              <span className="text-16">{account.mask}</span>
            </p>
          </article>
        </div>

        <div className="bank-card_icon">
          <Image src="/icons/Paypass.svg" width={20} height={24} alt="" />
          <Image
            src="/icons/mastercard.svg"
            width={45}
            height={32}
            alt="Mastercard"
            className="ml-5"
          />
        </div>

        <Image
          src="/icons/lines.png"
          width={316}
          height={190}
          alt=""
          className="absolute top-0 left-0"
        />
      </Link>

      {showBalance && account.sharableId && <Copy title={account.sharableId} />}
    </div>
  );
};

export default BankCard;
