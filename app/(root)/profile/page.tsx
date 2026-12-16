import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import HeaderBox from '@/components/HeaderBox';
import { AddressForm, PasswordForm } from '@/components/ProfileForms';
import { getLoggedInUser } from '@/lib/actions/user.actions';

export const metadata: Metadata = { title: 'Profile and settings' };

const Profile = async () => {
  const user = await getLoggedInUser();
  if (!user) redirect('/sign-in');

  return (
    <section className="payment-transfer w-full gap-10">
      <HeaderBox title="Profile and settings" subtext="Your details, your address and your password." />

      <section aria-labelledby="details-heading" className="flex flex-col gap-4">
        <h2 id="details-heading" className="header-2">
          Your details
        </h2>
        <dl className="grid max-w-[560px] grid-cols-[max-content_1fr] gap-x-8 gap-y-3 text-16">
          <dt className="font-medium text-gray-700">Name</dt>
          <dd className="text-gray-900">{user.name}</dd>
          <dt className="font-medium text-gray-700">Email</dt>
          <dd className="break-all text-gray-900">{user.email}</dd>
          <dt className="font-medium text-gray-700">Date of birth</dt>
          <dd className="text-gray-900">{user.dateOfBirth}</dd>
        </dl>
        <p className="text-14 max-w-[560px] text-gray-600">
          Your name and date of birth were verified when you opened your account, so they can&apos;t be changed here.
        </p>
      </section>

      <section aria-labelledby="address-heading" className="flex flex-col gap-4">
        <h2 id="address-heading" className="header-2">
          Address
        </h2>
        <AddressForm user={user} />
      </section>

      <section aria-labelledby="password-heading" className="flex flex-col gap-4">
        <h2 id="password-heading" className="header-2">
          Password
        </h2>
        <PasswordForm />
      </section>
    </section>
  );
};

export default Profile;
