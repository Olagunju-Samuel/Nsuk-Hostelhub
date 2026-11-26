import { currentUser, fail, json, safeUser, type ApiRequest } from '../_lib/http'

export const config = { runtime: 'nodejs' }

export default async function me(request: ApiRequest): Promise<Response> {
  if (request.method !== 'GET') return fail('Method not allowed.', 405)
  try {
    const user = await currentUser(request)
    if (!user) return json({ user: null }, 200, { 'Cache-Control': 'no-store' })
    return json({ user: safeUser(user) }, 200, { 'Cache-Control': 'no-store' })
  } catch (error) {
    console.error('[api/auth/me] session lookup failed', error instanceof Error ? error.message : 'unknown error')
    return fail('Session check is temporarily unavailable.', 503)
  }
}
