import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import AuthForm from '@/components/AuthForm';
import { createSessionClient } from '@/lib/supabase';

export const metadata: Metadata = { title: 'Choose a new password' };

// Reached from the emailed link via /auth/callback, which signs the user in first.
const ResetPassword = async () => {
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/forgot-password?error=expired');

  return (
    <section className="flex-center size-full max-sm:px-6">
      <AuthForm type="reset-password" />
    </section>
  );
};

export default ResetPassword;
