"use client";

import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
} from "@/components/ui/select"; 
import { formUrlQuery, formatAmount } from "@/lib/utils";

export const BankDropdown = ({
  accounts = [],
  selectedId,
  setValue,
  otherStyles,
}: BankDropdownProps) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [selected, setSelected] = useState(
    accounts.find((account) => account.bankRecordId === selectedId) ?? accounts[0]
  );

  const handleBankChange = (id: string) => {
    const account = accounts.find((account) => account.bankRecordId === id)!;

    setSelected(account);

    if (setValue) {
      // Inside a form: just record the choice.
      setValue("senderBank", id, { shouldValidate: true });
    } else {
      // Page-level picker: the selected bank lives in the URL (?id=), and the page resets to 1.
      const newUrl = formUrlQuery({ params: searchParams.toString(), key: "id", value: id });
      router.push(newUrl.replace(/([?&])page=[^&]*&?/, "$1").replace(/[?&]$/, ""), { scroll: false });
    }
  };

  return (
    <Select
      defaultValue={selected.bankRecordId}
      onValueChange={(value) => handleBankChange(value)}
    >
      <SelectTrigger
        aria-label={`Bank account: ${selected.name}`}
        className={`flex w-full bg-surface gap-3 md:w-[300px] ${otherStyles}`}
      >
        <Image
          src="/icons/credit-card.svg"
          className="icon-adaptive"
          width={20}
          height={20}
          alt=""
        />
        <p className="line-clamp-1 w-full text-left">{selected.name}</p>
      </SelectTrigger>
      <SelectContent
        className={`w-full bg-surface md:w-[300px] ${otherStyles}`}
        align="end"
      >
        <SelectGroup>
          <SelectLabel className="py-2 font-normal text-gray-500">
            Select a bank to display
          </SelectLabel>
          {accounts.map((account: Account) => (
            <SelectItem
              key={account.id}
              value={account.bankRecordId}
              className="cursor-pointer border-t"
            >
              <div className="flex flex-col ">
                <p className="text-16 font-medium">{account.name}</p>
                <p className="text-14 font-medium text-tide-700">
                  {formatAmount(account.currentBalance)}
                </p>
              </div>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};