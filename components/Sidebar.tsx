'use client';
import { sidebarLinks } from '@/constants';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import Footer from './Footer';
import PlaidLink from './PlaidLink';

const Sidebar = ({ user }: SidebarProps) => {
  const pathname = usePathname();
  return (
    <section className="sidebar">
      <nav className="flex flex-col gap-4">
        <Link href={'/'} className="mb-12 cursor-pointer items-center gap-2 flex">
          <Image src={'/icons/logo.svg'} alt="" width={34} height={34} className="max-xl:size-14" />
          <span className="sidebar-logo">Tidewell</span>
          <span className="sr-only xl:hidden">Tidewell home</span>
        </Link>
        {sidebarLinks.map((link) => {
          const isActive = pathname.startsWith(`${link.route}/`) || pathname === link.route;
          return (
            <Link
              key={link.label}
              href={link.route}
              aria-current={isActive ? 'page' : undefined}
              className={cn('sidebar-link', {
                'bg-tide-600': isActive,
              })}
            >
              <div className=" size-6 relative">
                <Image
                  src={link.imgURL}
                  alt=""
                  fill
                  className={cn(isActive ? 'brightness-[3] invert-0' : 'icon-adaptive')}
                />
              </div>
              <span
                className={cn('sidebar-label', {
                  '!text-white': isActive,
                })}
              >
                {link.label}
              </span>
              <span className="sr-only xl:hidden">{link.label}</span>
            </Link>
          );
        })}
        <PlaidLink />
      </nav>
      <Footer user={user} />
    </section>
  );
};

export default Sidebar;
