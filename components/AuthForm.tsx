'use client';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { authFormSchema, type AuthFormType } from '@/lib/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import CustomInput from './CustomInput';
import FormAlert from './FormAlert';
import { requestPasswordReset, signIn, signUp, updatePassword } from '@/lib/actions/user.actions';
import PlaidLink from './PlaidLink';

// Heading, intro, button and busy text for each mode.
const COPY: Record<AuthFormType, { title: string; subtext: string; submit: string; busy: string }> = {
  'sign-in': { title: 'Sign in', subtext: 'Welcome back. Enter your email and password.', submit: 'Sign in', busy: 'Signing in…' },
  'sign-up': { title: 'Create your account', subtext: 'It takes about two minutes.', submit: 'Create account', busy: 'Creating account…' },
  'forgot-password': {
    title: 'Reset your password',
    subtext: "Enter your account's email and we'll send you a link to choose a new password.",
    submit: 'Send reset link',
    busy: 'Sending…',
  },
  'reset-password': { title: 'Choose a new password', subtext: 'Use at least 8 characters.', submit: 'Save password', busy: 'Saving…' },
};

const AuthForm = ({ type, initialError = '' }: { type: AuthFormType; initialError?: string }) => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(initialError);
  const [notice, setNotice] = useState('');

  const formSchema = authFormSchema(type);

  // 1. Define your form.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    setErrorMessage('');
    setNotice('');

    try {
      // Sign up with Supabase & create Dwolla customer
      if (type === 'sign-up') {
        const userData = {
          firstName: data.firstName!,
          lastName: data.lastName!,
          address1: data.address1!,
          city: data.city!,
          state: data.state!,
          postalCode: data.postalCode!,
          dateOfBirth: data.dateOfBirth!,
          ssn: data.ssn!,
          email: data.email!,
          password: data.password!,
        };
        const newUser = await signUp(userData);
        
        if ('error' in newUser) {
          // Field-specific problems show under that field and move focus there.
          if (newUser.field) form.setError(newUser.field, { message: newUser.error }, { shouldFocus: true });
          else setErrorMessage(newUser.error);
        } else if ('notice' in newUser) {
          setNotice(newUser.notice);
        } else {
          setUser(newUser);
        }
      }
      if (type === 'sign-in') {
        const response = await signIn({
          email: data.email!,
          password: data.password!,
        });
        
        if ('error' in response) {
          setErrorMessage(response.error);
        } else {
          router.push('/');
        }
      }
      if (type === 'forgot-password') {
        const response = await requestPasswordReset({ email: data.email! });
        if ('error' in response) setErrorMessage(response.error);
        else setNotice(response.notice);
      }
      if (type === 'reset-password') {
        const response = await updatePassword({ password: data.password! });
        if ('error' in response) setErrorMessage(response.error);
        else router.push('/');
      }
    } catch (error) {
      console.error(error);
      setErrorMessage('Something went wrong on our side. Try again in a minute.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="auth-form">
      <header className="flex flex-col gap-5 md:gap-8">
        <Link href="/" className="cursor-pointer flex items-center gap-1">
          <Image src="/icons/logo.svg" width={34} height={34} alt="" />
          <span className="text-26 font-display font-bold text-black-1">Tidewell</span>
        </Link>

        <div className="flex flex-col gap-1 md:gap-3">
          <h1 className="text-24 lg:text-36 font-display font-semibold text-gray-900">
            {user ? 'Link your bank' : COPY[type].title}
          </h1>
          <p className="text-16 font-normal text-gray-600">
            {user ? 'Connect a bank account to see your balances.' : COPY[type].subtext}
          </p>
        </div>
      </header>
      {user ? (
        <div className="flex flex-col gap-4">
          <PlaidLink variant="primary" />
        </div>
      ) : (
        <>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {type === 'sign-up' && (
                <>
                  <div className="flex gap-4">
                    <CustomInput
                      formType={type}
                      control={form.control}
                      name="firstName"
                      label="First name"
                      placeholder="Enter your first name"
                    />
                    <CustomInput
                      formType={type}
                      control={form.control}
                      name="lastName"
                      label="Last name"
                      placeholder="Enter your last name"
                    />
                  </div>
                  <CustomInput
                    formType={type}
                    control={form.control}
                    name="address1"
                    label="Address"
                    placeholder="Enter your street address"
                  />
                  <CustomInput
                    formType={type}
                    control={form.control}
                    name="city"
                    label="City"
                    placeholder="Enter your city"
                  />
                  <div className="flex gap-4">
                    <CustomInput
                      formType={type}
                      control={form.control}
                      name="state"
                      label="State"
                      placeholder="Example: NY"
                    />
                    <CustomInput
                      formType={type}
                      control={form.control}
                      name="postalCode"
                      label="Postal code"
                      placeholder="Example: 11101"
                    />
                  </div>
                  <div className="flex gap-4">
                    <CustomInput
                      formType={type}
                      control={form.control}
                      name="dateOfBirth"
                      label="Date of birth"
                      placeholder="YYYY-MM-DD"
                    />
                    <CustomInput
                      formType={type}
                      control={form.control}
                      name="ssn"
                      label="SSN"
                      placeholder="Example: 1234"
                    />
                  </div>
                </>
              )}

              {type !== 'reset-password' && (
                <CustomInput
                  formType={type}
                  control={form.control}
                  name="email"
                  label="Email"
                  placeholder="Enter your email"
                />
              )}

              {type !== 'forgot-password' && (
                <CustomInput
                  formType={type}
                  control={form.control}
                  name="password"
                  label={type === 'reset-password' ? 'New password' : 'Password'}
                  placeholder={type === 'reset-password' ? 'Enter a new password' : 'Enter your password'}
                />
              )}

              {type === 'sign-in' && (
                <Link href="/forgot-password" className="form-link text-14 -mt-4 block w-fit">
                  Forgot your password?
                </Link>
              )}

              <div className="flex flex-col gap-4">
                <Button type="submit" disabled={isLoading} className="form-btn">
                  {isLoading ? (
                    <>
                      <Loader2 size={20} className="animate-spin motion-reduce:[animation-duration:6s]" aria-hidden="true" />
                      &nbsp; {COPY[type].busy}
                    </>
                  ) : (
                    COPY[type].submit
                  )}
                </Button>
              </div>
              <FormAlert message={errorMessage} />
              <FormAlert message={notice} tone="notice" />
            </form>
          </Form>

          <footer className="flex justify-center gap-1">
            <p className="text-14 font-normal text-gray-600">
              {type === 'sign-in' ? 'New to Tidewell?' : type === 'sign-up' ? 'Already have an account?' : 'Remembered it?'}
            </p>
            <Link href={type === 'sign-in' ? '/sign-up' : '/sign-in'} className="form-link">
              {type === 'sign-in' ? 'Create an account' : 'Sign in'}
            </Link>
          </footer>
        </>
      )}
    </section>
  );
};

export default AuthForm;
