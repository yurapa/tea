export const DB_UNAVAILABLE_MESSAGE =
  'The catalog is temporarily unavailable, please try again later.';

export function getPrismaErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;

  const record = error as {
    code?: unknown;
    cause?: unknown;
    meta?: { code?: unknown };
  };

  if (typeof record.code === 'string' && record.code) return record.code;
  if (typeof record.meta?.code === 'string' && record.meta.code) return record.meta.code;

  if (record.cause) return getPrismaErrorCode(record.cause);

  return undefined;
}

export function isDatabaseError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;

  const record = error as { name?: unknown; message?: unknown; code?: unknown };
  const name = typeof record.name === 'string' ? record.name : '';
  const message = typeof record.message === 'string' ? record.message : '';
  const code = getPrismaErrorCode(error);

  if (name.startsWith('Prisma')) return true;
  if (code && (/^P\d+/.test(code) || /^\d{5}$/.test(code))) return true;
  if (/database|prisma|quota|ECONNREFUSED|Can't reach database/i.test(message)) return true;

  return false;
}

export function logDatabaseError(error: unknown, context = 'Database query failed') {
  console.error(context, {
    code: getPrismaErrorCode(error) ?? null,
    name: error instanceof Error ? error.name : typeof error,
    message: error instanceof Error ? error.message : String(error),
  });
}
