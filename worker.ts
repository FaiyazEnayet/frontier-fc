// Runtime wiring adapted from the official DeepSpace public-board scaffold.
// Only auth, synchronized records and presence are enabled.
import { Hono } from 'hono'
import { RecordRoom, PresenceRoom, authenticatedRoomRequest, authWorkerFetch, verifyJwt, SESSION_COOKIE, workerErrorHandler } from 'deepspace/worker'
import type { DOBindings, DOManifest } from 'deepspace/worker'
import { schemas } from './src/schemas'
import { ROOM_ID, validate } from './src/lib/engine'

export const __DO_MANIFEST__ = [
  { binding: 'RECORD_ROOMS', className: 'AppRecordRoom', sqlite: true },
  { binding: 'PRESENCE_ROOMS', className: 'AppPresenceRoom', sqlite: true },
] as const satisfies DOManifest
export interface Env extends DOBindings<typeof __DO_MANIFEST__> {
  ASSETS: Fetcher; AUTH_WORKER_URL: string; AUTH_JWT_PUBLIC_KEY: string;
  AUTH_JWT_ISSUER: string; DEEPSPACE_APP_ID: string; APP_NAME: string;
  OWNER_USER_ID: string; APP_OWNER_JWT: string; APP_IDENTITY_TOKEN?: string;
  PLATFORM_WORKER?: Fetcher; PLATFORM_WORKER_URL?: string;
}

export class AppPresenceRoom extends PresenceRoom<Env> {}
export class AppRecordRoom extends RecordRoom<Env> {
  private queue: Promise<void> = Promise.resolve()
  protected get debugRoutesEnabled(): boolean { return false }
  constructor(state: DurableObjectState, env: Env) { super(state, env, schemas, { ownerUserId: env.OWNER_USER_ID }) }
  async fetch(request: Request): Promise<Response> {
    const response = await super.fetch(request)
    // super.fetch initializes schema tables. This one immutable room is seeded
    // before clients can subscribe; users never need room-write privileges.
    if (new URL(request.url).pathname.startsWith('/ws/')) {
      this.sql.exec('INSERT OR IGNORE INTO c_rooms (_row_id,_created_by,_created_at,_updated_at,col_key,col_title) VALUES (?,?,?,?,?,?)', ROOM_ID, this.env.OWNER_USER_ID, '2026-11-27T00:00:00Z', '2026-11-27T00:00:00Z', ROOM_ID, 'The 2015/16 Draft Room')
    }
    return response
  }
  webSocketMessage(ws: WebSocket, message: ArrayBuffer | string): Promise<void> {
    const work = this.queue.then(() => this.checkedMessage(ws, message))
    this.queue = work.catch(() => undefined)
    return work
  }
  private async checkedMessage(ws: WebSocket, message: ArrayBuffer | string): Promise<void> {
    if (typeof message !== 'string') return super.webSocketMessage(ws, message)
    let msg: { type?: string; payload?: { collection?: string; recordId?: string; requestId?: string; data?: Record<string, unknown> } }
    try { msg = JSON.parse(message) } catch { return super.webSocketMessage(ws, message) }
    if (!msg || typeof msg !== 'object') return super.webSocketMessage(ws, message)
    const p = msg.payload
    if (msg.type !== 'core.put' || p?.collection !== 'squads') return super.webSocketMessage(ws, message)
    const actor = ws.deserializeAttachment() as { userId: string } | null
    const refuse = (error: string) => {
      ws.send(JSON.stringify(p.requestId ? { type: 'records.ack', payload: { requestId: p.requestId, success: false, error } } : { type: 'core.error', payload: { error } }))
    }
    if (!actor || actor.userId.startsWith('anon-')) return refuse('Sign in to draft a squad.')
    if (!p.recordId || typeof p.recordId !== 'string' || !p.data || typeof p.data !== 'object' || Array.isArray(p.data)) return refuse('Invalid squad update.')
    // Let the SDK honor its already-accepted confirmed-write replay before
    // checking current lock state. Each new mutation is validated once.
    // A storage read that throws must refuse visibly, never drop the write silently.
    let previous
    try {
      if (typeof p.requestId === 'string' && this.sql.exec('SELECT 1 FROM _confirmed_writes WHERE user_id = ? AND request_id = ?', actor.userId, p.requestId).toArray().length) return super.webSocketMessage(ws, message)
      previous = this.sql.exec('SELECT * FROM c_squads WHERE _row_id = ?', p.recordId).toArray()[0]
    } catch { return refuse('The room could not save that pick. Try again.') }
    if (previous && previous.col_userid !== actor.userId) return refuse('You can only edit your own squad.')
    let ids: unknown = p.data.playerIds
    if (ids === undefined) {
      try {
        ids = previous ? JSON.parse(String(previous.col_playerids)) : []
      } catch {
        return refuse('The saved squad could not be read. Clear your XI and try again.')
      }
    }
    const locked = p.data.locked === undefined ? (previous?.col_locked ?? false) : p.data.locked
    if (![true, false, 0, 1].includes(locked as boolean)) return refuse('Invalid lock state.')
    if ((p.data.roomId ?? previous?.col_roomid) !== ROOM_ID) return refuse('Use the shared 2015/16 draft room.')
    if (p.data.userId !== undefined && p.data.userId !== actor.userId) return refuse('Squad ownership comes from your signed-in account.')
    if (Object.keys(p.data).some(key => !['userId','roomId','playerIds','locked','label'].includes(key))) return refuse('Only player choices and lock state can be saved. Scores come from the export.')
    if (previous?.col_locked && p.data.playerIds !== undefined && JSON.stringify(ids) !== previous.col_playerids) return refuse('Your squad is locked. Unlock it before editing.')
    const error = validate(ids, !!locked)
    if (error) return refuse(error)
    return super.webSocketMessage(ws, message)
  }
}

const app = new Hono<{ Bindings: Env }>()
app.get('/api/auth/social-redirect', c => {
  const provider = c.req.query('provider')
  if (provider !== 'github' && provider !== 'google') return c.json({ error: 'Unsupported sign-in provider' }, 400)
  return c.redirect(`${new URL(c.env.AUTH_WORKER_URL).origin}/login/social?provider=${provider}&returnTo=${encodeURIComponent(new URL(c.req.url).origin)}`)
})
app.get('/api/auth/oauth-complete', async c => {
  const home = new URL('/', c.req.url).toString(), code = c.req.query('code')
  if (!code) return c.redirect(home)
  const response = await authWorkerFetch(c.env, '/api/auth/exchange-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) })
  if (!response.ok) return c.redirect(home)
  const result = await response.json() as { sessionToken?: string }
  if (!result.sessionToken) return c.redirect(home)
  return new Response(null, { status: 302, headers: { Location: home, 'Set-Cookie': `${SESSION_COOKIE}=${encodeURIComponent(result.sessionToken)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000` } })
})
app.all('/api/auth/sign-out', async c => {
  try { await authWorkerFetch(c.env, '/api/auth/sign-out', { method: 'POST', headers: c.req.raw.headers }) } catch { /* Always expire app cookie. */ }
  return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json', 'Set-Cookie': `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` } })
})
app.all('/api/auth/*', async c => {
  const url = new URL(c.req.url)
  const response = await authWorkerFetch(c.env, url.pathname + url.search, { method: c.req.method, headers: c.req.raw.headers, body: ['GET','HEAD'].includes(c.req.method) ? undefined : c.req.raw.body })
  const headers = new Headers(response.headers), cookie = headers.get('set-cookie')
  if (cookie) headers.set('set-cookie', cookie.replace(/;\s*Domain=[^;]*/gi, ''))
  return new Response(response.body, { status: response.status, headers })
})
app.get('/ws/:roomId', async c => {
  if (c.req.param('roomId') !== `app:${c.env.DEEPSPACE_APP_ID}`) return c.json({ error: 'Unknown room' }, 404)
  const token = new URL(c.req.url).searchParams.get('token')
  const auth = token ? (await verifyJwt({ publicKey: c.env.AUTH_JWT_PUBLIC_KEY, issuer: c.env.AUTH_JWT_ISSUER }, token)).result : null
  if (token && !auth) return c.json({ error: 'Unauthorized' }, 401)
  return c.env.RECORD_ROOMS.get(c.env.RECORD_ROOMS.idFromName(c.req.param('roomId'))).fetch(authenticatedRoomRequest(c.req.raw, auth))
})
app.get('/ws/presence/:scopeId', async c => {
  if (c.req.param('scopeId') !== `app:${c.env.DEEPSPACE_APP_ID}:${ROOM_ID}`) return c.json({ error: 'Unknown room' }, 404)
  const token = new URL(c.req.url).searchParams.get('token')
  const auth = token ? (await verifyJwt({ publicKey: c.env.AUTH_JWT_PUBLIC_KEY, issuer: c.env.AUTH_JWT_ISSUER }, token)).result : null
  if (!auth) return c.json({ error: 'Sign in for presence' }, 401)
  return c.env.PRESENCE_ROOMS.get(c.env.PRESENCE_ROOMS.idFromName(c.req.param('scopeId'))).fetch(authenticatedRoomRequest(c.req.raw, auth))
})
app.all('/api/*', c => c.json({ error: 'not_found' }, 404))
app.get('*', async c => {
  const response = await c.env.ASSETS.fetch(c.req.raw)
  if (response.status !== 404) return response
  const url = new URL(c.req.url)
  if (url.pathname.split('/').at(-1)?.includes('.') || /^\/(ws|internal|v1|_deepspace|\.well-known)(\/|$)/.test(url.pathname)) return c.notFound()
  url.pathname = '/'
  return c.env.ASSETS.fetch(new Request(url, c.req.raw))
})
app.onError(workerErrorHandler('error'))
export default app
