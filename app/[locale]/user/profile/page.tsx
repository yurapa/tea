import { Metadata } from 'next';
import { SessionProvider } from 'next-auth/react';

import { auth } from '@/auth';
import { safeQuery } from '@/lib/safe-query';
import DbUnavailableMarker from '@/components/shared/db-unavailable-marker';
import ProfileForm from '@/app/[locale]/user/profile/profile-form';

export const metadata: Metadata = {
  title: 'Customer Profile',
};

const ProfilePage = async () => {
  const sessionResult = await safeQuery(() => auth(), null, 'Failed to load session for profile');
  const session = sessionResult.data;

  return (
    <SessionProvider session={session}>
      <DbUnavailableMarker show={sessionResult.dbUnavailable} />
      <div className="mx-auto max-w-md space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Profile</h2>
        <ProfileForm />
      </div>
    </SessionProvider>
  );
};

export default ProfilePage;
