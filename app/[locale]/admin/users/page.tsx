import Link from 'next/link';
import { Metadata } from 'next';

import { auth } from '@/auth';
import { formatId } from '@/lib/utils';
import { getAllUsers, deleteUser } from '@/lib/actions/user.actions';
import { safeQuery } from '@/lib/safe-query';
import DbUnavailableMarker from '@/components/shared/db-unavailable-marker';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Pagination from '@/components/shared/pagination';
import DeleteDialog from '@/components/shared/delete-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { IUser } from '@/types';

export const metadata: Metadata = {
  title: 'Admin Users',
};

const AdminUserPage = async (props: {
  searchParams: Promise<{
    page: string;
    query: string;
  }>;
}) => {
  const { page = '1', query: searchText } = await props.searchParams;
  const usersResult = await safeQuery(
    () => getAllUsers({ page: Number(page), query: searchText }),
    { data: [], totalPages: 1 },
    'Failed to load admin users'
  );
  const users = usersResult.data;
  const sessionResult = await safeQuery(() => auth(), null, 'Failed to load session for admin users');
  const session = sessionResult.data;
  const isAdmin = session?.user.role === 'admin';

  return (
    <div className="space-y-2">
      <DbUnavailableMarker show={usersResult.dbUnavailable || sessionResult.dbUnavailable} />
      <div className="flex items-center gap-3">
        <h1 className="h2-bold">Users</h1>
        {searchText && (
          <div>
            Filtered by <i>&quot;{searchText}&quot;</i>{' '}
            <Link href={`/app/%5Blocale%5D/admin/users`}>
              <Button variant="outline" size="sm">
                Remove Filter
              </Button>
            </Link>
          </div>
        )}
      </div>
      <div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>NAME</TableHead>
              <TableHead>EMAIL</TableHead>
              <TableHead>ROLE</TableHead>
              <TableHead>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users?.data.map((user: IUser) => (
              <TableRow key={user.id}>
                <TableCell>{formatId(user.id)}</TableCell>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  {user.role === 'admin' && <Badge variant="destructive">Admin</Badge>}
                  {user.role === 'editor' && <Badge variant="default">Editor</Badge>}
                  {user.role === 'user' && <Badge variant="secondary">User</Badge>}
                </TableCell>
                <TableCell className="flex gap-1">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/users/${user.id}`}>Edit</Link>
                  </Button>
                  <DeleteDialog id={user.id} action={deleteUser} isDisabled={!isAdmin} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {users.totalPages > 1 && <Pagination page={page} totalPages={users.totalPages} />}
      </div>
    </div>
  );
};

export default AdminUserPage;
