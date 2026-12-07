-- Keep the Dwolla transfer link so its real status can be checked.
alter table public.transactions add column transfer_url text;

-- Rows from before this migration have no transfer link to check, so they keep the old "done" status.
alter table public.transactions add column status text not null default 'processed'
  check (status in ('pending', 'processed', 'failed', 'cancelled'));
alter table public.transactions alter column status set default 'pending';
