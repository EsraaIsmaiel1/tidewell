import MobileNav from '@/components/MobileNav';
import Sidebar from '@/components/Sidebar';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import Image from 'next/image';
import { redirect } from 'next/navigation';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const loggedIn = await getLoggedInUser();
  if (!loggedIn) redirect('/sign-in');

  return (
    <div className="flex h-screen w-full font-inter">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Sidebar user={loggedIn} />
      <div className="flex size-full min-w-0 flex-col">
        <header className="root-layout">
          <Image src={'/icons/logo.svg'} alt="Tidewell" width={30} height={30} />
          <div className="max-lg:block hidden">
            <MobileNav user={loggedIn} />
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="flex min-h-0 min-w-0 flex-1 outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}
