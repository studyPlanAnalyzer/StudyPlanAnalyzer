import { before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { CLIENT_ID, googleToken, keySet, makeKey } from '../auth/google-fixtures';

// The route files load lib/db, which refuses to load without an address. This
// one points nowhere (port 1 on this computer) and is never connected to.
process.env.DATABASE_URL ??= 'postgresql://nobody@127.0.0.1:1/none';
type Route = (req: NextRequest) => Promise<Response>;
let googleSignIn: Route;
let refresh: Route;
const key = makeKey('key-1');
before(async () => {
  process.env.GOOGLE_CLIENT_ID = CLIENT_ID;
  (await import('@/lib/auth/google-token')).setGoogleKeySourceForTests(keySet(key));
  googleSignIn = (await import('@/app/api/auth/google/route')).POST as Route;
  refresh = (await import('@/app/api/auth/refresh/route')).POST as Route;
});

// Hundreds of parents can sign up together on one school wifi after a demo,
// and they all share one internet address. These requests stop right after
// the limit check (a body that isn't JSON, no refresh cookie), so no database
// is needed: anything but 429 means the limit let the request through.

function from(ip: string, url: string, body?: string) {
  return new NextRequest(`http://localhost${url}`, {
    method: 'POST',
    headers: { 'x-real-ip': ip, 'content-type': 'application/json' },
    body,
  });
}

describe('rate limits: a school full of parents on one wifi', () => {
  it('lets 500 parents sign in from one address', async () => {
    for (let i = 0; i < 500; i++) {
      const res = await googleSignIn(from('203.0.113.10', '/api/auth/google', 'not json'));
      assert.notEqual(res.status, 429, `parent ${i + 1} was blocked`);
    }
  });

  it('lets 500 parents stay signed in from one address', async () => {
    for (let i = 0; i < 500; i++) {
      const res = await refresh(from('203.0.113.11', '/api/auth/refresh'));
      assert.notEqual(res.status, 429, `parent ${i + 1} was blocked`);
    }
  });

  it('still stops a flood from one address', async () => {
    let blocked = 0;
    for (let i = 0; i < 1100; i++) {
      const res = await googleSignIn(from('203.0.113.12', '/api/auth/google', 'not json'));
      if (res.status === 429) blocked++;
    }
    assert.equal(blocked, 100);
  });

  it('stops one Google account after 10 sign-ins, even from different addresses', async () => {
    // The first 10 pass the limit and then fail on the database, which this
    // test has none of (a 500); the 11th is stopped before it gets that far.
    const credential = JSON.stringify({ credential: googleToken(key, { sub: 'limit-test-account' }) });
    const statuses: number[] = [];
    const quiet = console.error;
    console.error = () => {};
    try {
      for (let i = 0; i < 11; i++) {
        const res = await googleSignIn(from(`198.51.100.${i + 1}`, '/api/auth/google', credential));
        statuses.push(res.status);
      }
    } finally {
      console.error = quiet;
    }
    assert.ok(statuses.slice(0, 10).every((s) => s !== 429), `blocked too early: ${statuses}`);
    assert.equal(statuses[10], 429);
  });
});
