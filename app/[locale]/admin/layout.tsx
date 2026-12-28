import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

import { APP_NAME } from '@/lib/constants';
import Menu from '@/components/shared/header/menu';
import AdminSearch from '@/components/shared/admin/admin-search';
import MainNav from './main-nav';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { safeQuery } from '@/lib/safe-query';
import DbUnavailableMarker from '@/components/shared/db-unavailable-marker';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const sessionResult = await safeQuery(() => auth(), null, 'Failed to load session for admin');
  const session = sessionResult.data;
  const role = session?.user?.role;

  if (role !== 'admin' && role !== 'editor') {
    redirect('/');
  }

  return (
    <>
      <DbUnavailableMarker show={sessionResult.dbUnavailable} />
      <div className="flex flex-col">
        <div className="container mx-auto border-b">
          <div className="flex h-16 items-center px-4">
            <Link href="/" className="w-22">
              <Image src="/images/logo.svg" width={48} height={48} alt={`${APP_NAME} logo`} />
            </Link>
            <MainNav className="mx-6" />
            <div className="ml-auto flex items-center space-x-4">
              <AdminSearch />
              <Menu />
            </div>
          </div>
        </div>
        <div className="container mx-auto flex-1 space-y-4 p-8 pt-6">{children}</div>
      </div>
    </>
  );
}
