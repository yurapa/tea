import { safeQuery } from '../lib/safe-query';
import { getPrismaErrorCode, isDatabaseError } from '../lib/db-error';

describe('safeQuery', () => {
  it('returns query data when the database is available', async () => {
    const result = await safeQuery(async () => ['tea'], []);

    expect(result).toEqual({ data: ['tea'], dbUnavailable: false });
  });

  it('logs the Prisma code and returns the fallback when the query throws', async () => {
    const error = Object.assign(new Error('Your account or project has exceeded the quota'), {
      code: '53000',
    });
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);

    const result = await safeQuery(async () => {
      throw error;
    }, []);

    expect(result).toEqual({ data: [], dbUnavailable: true });
    expect(spy).toHaveBeenCalledWith(
      'Database query failed',
      expect.objectContaining({ code: '53000' })
    );

    spy.mockRestore();
  });
});

describe('database error helpers', () => {
  it('reads a Prisma or Postgres error code', () => {
    expect(getPrismaErrorCode({ code: 'P1001' })).toBe('P1001');
    expect(isDatabaseError(new Error('Your account or project has exceeded the quota'))).toBe(true);
  });
});
