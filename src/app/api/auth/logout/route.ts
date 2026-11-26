import { apiError, deleteSqlSession, jsonResponse, makeSessionCookie, validSameOrigin } from '@/lib/sql-db'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  if (!validSameOrigin(request)) return apiError('Request origin is not allowed.', 403)
  try {
    await deleteSqlSession(request)
    return jsonResponse({ message: 'Signed out.' }, 200, { 'Set-Cookie': makeSessionCookie('', 0) })
  } catch (error) {
    console.error('[api/auth/logout]', error instanceof Error ? error.message : 'unknown failure')
    return apiError('Sign-out is unavailable.', 503)
  }
}
