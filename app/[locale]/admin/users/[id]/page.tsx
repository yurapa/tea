import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getUserById } from '@/lib/actions/user.actions';
import { safeQuery } from '@/lib/safe-query';
import DbUnavailableMarker from '@/components/shared/db-unavailable-marker';
import UpdateUserForm from './update-user-form';

export const metadata: Metadata = {
  title: 'Update User',
};

const AdminUserUpdatePage = async (props: {
  params: Promise<{
    id: string;
  }>;
}) => {
  const { id } = await props.params;
  const userResult = await safeQuery(() => getUserById(id), null, 'Failed to load admin user');
  const user = userResult.data;

  if (userResult.dbUnavailable) {
    return (
      <div className="mx-auto max-w-lg space-y-8">
        <DbUnavailableMarker show />
        <h1 className="h2-bold">Update User</h1>
        <p className="text-sm text-muted-foreground">
          The catalog is temporarily unavailable, please try again later.
        </p>
      </div>
    );
  }

  if (!user) notFound();

  return (
    <div className="mx-auto max-w-lg space-y-8">
      <h1 className="h2-bold">Update User</h1>
      <UpdateUserForm user={user} />
    </div>
  );
};

export default AdminUserUpdatePage;
