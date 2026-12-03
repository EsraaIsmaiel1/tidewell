import type { Metadata } from 'next';
import AuthForm from '@/components/AuthForm';
import React from 'react';

export const metadata: Metadata = { title: 'Create account' };

const SignUp = () => {
  return (
    <section className="flex-center size-full max-sm:px-6">
      <AuthForm type="sign-up" />
    </section>
  );
};

export default SignUp;
