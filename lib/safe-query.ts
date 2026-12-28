import { logDatabaseError } from '@/lib/db-error';

export type SafeQueryResult<T> = {
  data: T;
  dbUnavailable: boolean;
};

export async function safeQuery<T>(
  query: () => Promise<T>,
  fallback: T,
  context = 'Database query failed'
): Promise<SafeQueryResult<T>> {
  try {
    return {
      data: await query(),
      dbUnavailable: false,
    };
  } catch (error) {
    logDatabaseError(error, context);
    return {
      data: fallback,
      dbUnavailable: true,
    };
  }
}
