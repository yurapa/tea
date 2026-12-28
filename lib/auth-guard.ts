import { auth } from '@/auth';

export function isStaffRole(role?: string | null) {
  return role === 'admin' || role === 'editor';
}

export async function requireSession() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error('User is not authenticated');
  }

  return session;
}

export async function requireStaff() {
  const session = await requireSession();

  if (!isStaffRole(session.user.role)) {
    throw new Error('Admin permission required');
  }

  return session;
}

export async function requireAdmin() {
  const session = await requireSession();

  if (session.user.role !== 'admin') {
    throw new Error('Admin permission required');
  }

  return session;
}
