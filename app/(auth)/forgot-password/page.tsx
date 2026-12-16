import type { Metadata } from 'next';

import AuthForm from '@/components/AuthForm';

export const metadata: Metadata = { title: 'Reset your password' };

const ForgotPassword = async ({ searchParams }: { searchParams: Promise<{ error?: string }> }) => {
  const { error } = await searchParams;

  return (
    <section className="flex-center size-full max-sm:px-6">
      <AuthForm
        type="forgot-password"
        initialError={error === 'expired' ? 'That reset link has expired or was already used. Request a new one.' : ''}
      />
    </section>
  );
};

export default ForgotPassword;
