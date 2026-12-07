import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;

// Acts as the signed-in user (reads/writes the auth cookies).
export async function createSessionClient() {
  const cookieStore = await cookies();

  return createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only; proxy.ts refreshes them instead.
        }
      },
    },
  });
}

// Bypasses row level security. Server-only: never import this from a client component.
export function createAdminClient() {
  return createClient(url, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Column lists that alias snake_case columns to the camelCase shapes in types/index.d.ts.
export const USER_COLUMNS =
  'id, email, name, firstName:first_name, lastName:last_name, address1, city, state, postalCode:postal_code, dateOfBirth:date_of_birth, dwollaCustomerId:dwolla_customer_id, dwollaCustomerUrl:dwolla_customer_url';
export const BANK_COLUMNS =
  'id, userId:user_id, bankId:bank_id, accountId:account_id, accessToken:access_token, fundingSourceUrl:funding_source_url, sharableId:sharable_id';
export const TRANSACTION_COLUMNS =
  'id, name, amount, channel, category, email, createdAt:created_at, senderId:sender_id, senderBankId:sender_bank_id, receiverId:receiver_id, receiverBankId:receiver_bank_id, transferUrl:transfer_url, status';
