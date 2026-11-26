import { deleteSession, ensureSameOrigin, fail, json, sessionCookie, type ApiRequest } from '../_lib/http'

export const config = { runtime: 'nodejs' }

export default async function logout(request: ApiRequest): Promise<Response> {
  if (request.method !== 'POST') return fail('Method not allowed.', 405)
  if (!ensureSameOrigin(request)) return fail('Request origin is not allowed.', 403)
  try {
    await deleteSession(request)
    return json({ message: 'Signed out.' }, 200, { 'Set-Cookie': sessionCookie('', 0) })
  } catch (error) {
    console.error('[api/auth/logout] logout failed', error instanceof Error ? error.message : 'unknown error')
    return fail('Sign-out is temporarily unavailable.', 503)
  }
}
