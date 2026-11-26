import { apiError, jsonResponse, sqlCurrentUser, userDto } from '@/lib/sql-db'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  try {
    const user = await sqlCurrentUser(request)
    return jsonResponse({ user: user ? userDto(user) : null }, 200, { 'Cache-Control': 'no-store' })
  } catch (error) {
    console.error('[api/auth/me]', error instanceof Error ? error.message : 'unknown failure')
    return apiError('Session check is unavailable. Verify the database configuration.', 503)
  }
}
