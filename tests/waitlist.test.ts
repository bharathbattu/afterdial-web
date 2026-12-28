import test from 'node:test'
import assert from 'node:assert/strict'
import { onRequest } from '../functions/api/waitlist'
import { validEmail } from '../src/config/email'
import { APP_LIVE, WAITLIST_ENDPOINT } from '../src/config/site'
import { cues, quote, webVTT } from '../src/config/transcript'

const url = 'https://example.org/api/waitlist'
const post = (body: string, headers: Record<string, string> = {}) => new Request(url, {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body,
})
const body = JSON.stringify({ email: ' Test+Inbox@EXAMPLE.org ' })

test('email validation', () => {
  for (const email of ['x', '', '@', '1@-domain.org', '.ok@host.com', 'x@.io', 'x @here.test',
    'a@b', 'a..b@example.org', 'a,b@example.org', 'a\0b@example.org', 'a'.repeat(65) + '@example.org']) {
    assert.equal(validEmail(email), false)
  }
  assert.equal(validEmail('a+b@example.org'), true)
})

test('captions and pull quote share one transcript', () => {
  assert.equal(cues.length, 5)
  assert.match(webVTT(), /^WEBVTT\n\n00:00:00.000/)
  assert.ok(webVTT().includes('00:00:10.790'))
  assert.equal(quote, 'Never stop playing games as you work to become rich and live happily.')
})

test('missing binding and storage failures return a private JSON error', { skip: APP_LIVE }, async () => {
  const fail = async () => { throw Error('private KV error') }
  for (const env of [
    {},
    { WAITLIST_KV: { get: fail, put: fail } },
    { WAITLIST_KV: { get: async () => null, put: fail } },
  ]) {
    const res = await onRequest({ request: post(body), env })
    assert.equal(res.status, 503)
    assert.equal(res.headers.get('cache-control'), 'no-store')
    assert.deepEqual(await res.json(), { ok: false, error: 'Waitlist unavailable' })
  }
})

test('only POST is allowed, including for preflight requests', async () => {
  for (const method of ['GET', 'HEAD', 'OPTIONS', 'DELETE', 'PUT', 'PATCH']) {
    const res = await onRequest({ request: new Request(url, { method }), env: {} })
    assert.equal(res.status, 405)
    assert.equal(res.headers.get('allow'), 'POST')
  }
})

test('rejects malformed, oversized and cross-site requests before storage', { skip: APP_LIVE }, async () => {
  for (const [request, status] of [
    [post(body, { origin: 'https://other.example.org' }), 403],
    [post(body, { 'Content-Type': 'text/plain' }), 400],
    [post(body, { 'Content-Length': '1025' }), 400],
    [post(body.padEnd(1025)), 400],
    [post(JSON.stringify({ email: 'x@example.org', extra: 'é'.repeat(500) })), 400],
    [post('bad'), 400],
    [post('{}'), 400],
    [post('null'), 400],
    [post('{"email":42}'), 400],
    [post('{"email":"abc"}'), 400],
  ] as const) {
    const res = await onRequest({ request, env: {} })
    assert.equal(res.status, status)
    assert.equal((await res.json()).ok, false)
  }
})

test('normalized signups keep the original entry and timestamp', async () => {
  assert.equal(WAITLIST_ENDPOINT, '/api/waitlist')
  const db = new Map<string, string>()
  let writes = 0
  const env = { WAITLIST_KV: {
    get: async (key: string) => db.get(key) ?? null,
    put: async (key: string, value: unknown) => { writes++; db.set(key, String(value)) },
  } }
  const email = 'test+inbox@example.org'
  for (const encoded of [body, JSON.stringify({ email })]) {
    const request = post(encoded, { 'Content-Type': 'application/json; charset=utf-8' })
    const res = await onRequest({ request, env })
    assert.equal(res.status, APP_LIVE ? 410 : 200)
    assert.deepEqual(await res.json(), { ok: !APP_LIVE })
  }
  if (APP_LIVE) return assert.equal(db.size, 0)
  assert.equal(writes, 1)
  assert.equal(db.size, 1)
  const record = JSON.parse(db.get('waitlist:' + email)!)
  assert.deepEqual(record, { email, createdAt: new Date(record.createdAt).toISOString() })
})
