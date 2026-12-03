import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockExecute = vi.fn();

vi.mock('@/db', () => ({
  db: {
    execute: (...args) => mockExecute(...args),
  },
}));

import { GET } from '@/app/api/keep-alive/route';

describe('/api/keep-alive route', () => {
  const originalSecret = process.env.CRON_SECRET;

  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.CRON_SECRET;
  });

  afterEach(() => {
    if (originalSecret !== undefined) {
      process.env.CRON_SECRET = originalSecret;
    } else {
      delete process.env.CRON_SECRET;
    }
  });

  it('returns 200 ok when database responds to SELECT 1', async () => {
    mockExecute.mockResolvedValueOnce([{ '?column?': 1 }]);
    const res = await GET(new Request('http://localhost:3000/api/keep-alive'));
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(typeof json.ts).toBe('number');
    expect(mockExecute).toHaveBeenCalledTimes(1);
  });

  it('enforces Bearer CRON_SECRET when configured', async () => {
    process.env.CRON_SECRET = 'secret-cron-token';
    mockExecute.mockResolvedValueOnce([{ '?column?': 1 }]);

    const unauthorized = await GET(new Request('http://localhost:3000/api/keep-alive'));
    expect(unauthorized.status).toBe(401);
    expect(mockExecute).not.toHaveBeenCalled();

    const authorized = await GET(
      new Request('http://localhost:3000/api/keep-alive', {
        headers: { Authorization: 'Bearer secret-cron-token' },
      }),
    );
    expect(authorized.status).toBe(200);
    expect(mockExecute).toHaveBeenCalledTimes(1);
  });

  it('returns 500 when database query throws', async () => {
    mockExecute.mockRejectedValueOnce(new Error('Connection refused'));
    const res = await GET(new Request('http://localhost:3000/api/keep-alive'));
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.ok).toBe(false);
    expect(json.error).toBe('Connection refused');
  });
});
