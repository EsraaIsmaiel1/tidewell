'use client';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { sidebarLinks } from '@/constants';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Footer from './Footer';
import PlaidLink from './PlaidLink';
const MobileNav = ({ user }: MobileNavProps) => {
  const pathname = usePathname();

  return (
    <section className="w-full max-w-[264px]">
      <Sheet>
        <SheetTrigger>
          <Image
            src={'/icons/hamburger.svg'}
            alt="Open menu"
            width={30}
            height={30}
            className="icon-adaptive cursor-pointer"
          />
        </SheetTrigger>
        <SheetContent side="left" className="border-none bg-surface p-5">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Go to another page or log out.</SheetDescription>
          <Link href={'/'} className=" cursor-pointer items-center gap-1 flex px-4 mb-7 ">
            <Image src={'/icons/logo.svg'} alt="" width={34} height={34} />
            <span className="text-26 font-display font-bold text-black-1">Tidewell</span>
          </Link>
          <div className="mobile-nav-sheet">
            <SheetClose asChild>
              <nav className="flex flex-col h-full gap-6 text-white">
                {sidebarLinks.map((link) => {
                  const isActive = pathname.startsWith(`${link.route}/`) || pathname === link.route;
                  return (
                    <SheetClose asChild key={link.route}>
                      <Link
                        key={link.label}
                        href={link.route}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn('mobile-nav-sheet_close w-full', {
                          'bg-tide-600': isActive,
                        })}
                      >
                        <Image
                          src={link.imgURL}
                          alt=""
                          width={20}
                          height={20}
                          className={cn(isActive ? 'brightness-[3] invert-0' : 'icon-adaptive')}
                        />
                        <p
                          className={cn('text-16 font-semibold text-black-2', {
                            'text-white': isActive,
                          })}
                        >
                          {link.label}
                        </p>
                      </Link>
                    </SheetClose>
                  );
                })}
              </nav>
            </SheetClose>
            <PlaidLink />
            <Footer user={user} type="mobile" />
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
};

export default MobileNav;
