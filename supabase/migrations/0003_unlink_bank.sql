-- Let a user unlink a bank. Transfers stay (the other person still needs them in their history);
-- the unlinked side's bank id becomes null.
alter table public.transactions alter column sender_bank_id drop not null;
alter table public.transactions alter column receiver_bank_id drop not null;

alter table public.transactions drop constraint transactions_sender_bank_id_fkey;
alter table public.transactions add constraint transactions_sender_bank_id_fkey
  foreign key (sender_bank_id) references public.banks (id) on delete set null;

alter table public.transactions drop constraint transactions_receiver_bank_id_fkey;
alter table public.transactions add constraint transactions_receiver_bank_id_fkey
  foreign key (receiver_bank_id) references public.banks (id) on delete set null;
