import type { KVNamespace } from '@cloudflare/workers-types'
import { validEmail } from '../../src/config/email'
import { APP_LIVE } from '../../src/config/site'

type Bindings = {
  WAITLIST_KV?: Pick<KVNamespace, 'put'> & { get(key: string): Promise<string | null> }
}
const maxBytes = 1024
function reply(status: number) {
  const headers = new Headers({ 'Cache-Control': 'no-store' })
  if (status === 405) headers.set('Allow', 'POST')
  const body = status === 503 ? { ok: false, error: 'Waitlist unavailable' } : { ok: status === 200 }
  return Response.json(body, { status, headers })
}

export async function onRequest(context: { request: Request, env: Bindings }) {
  const { request } = context
  if (request.method !== 'POST') return reply(405)
  if (APP_LIVE) return reply(410)
  const origin = request.headers.get('Origin')
  if (origin && origin !== new URL(request.url).origin) return reply(403)
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return reply(400)
  if (Number(request.headers.get('content-length')) > maxBytes) return reply(400)
  const reader = request.body?.getReader()
  if (!reader) return reply(400)
  let email: string
  try {
    const bytes = new Uint8Array(maxBytes)
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (size + value.byteLength > bytes.length) {
        await reader.cancel()
        return reply(400)
      }
      bytes.set(value, size)
      size += value.byteLength
    }
    const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, size)))
    if (typeof data?.email !== 'string') return reply(400)
    email = data.email.trim().toLowerCase()
    if (!validEmail(email)) return reply(400)
  } catch {
    return reply(400)
  }
  const kv = context.env.WAITLIST_KV
  if (!kv) return reply(503)
  try {
    const key = 'waitlist:' + email
    if (await kv.get(key) === null) {
      await kv.put(key, JSON.stringify({ email, createdAt: new Date().toISOString() }))
    }
    return reply(200)
  } catch {
    return reply(503)
  }
}
