import bcrypt from 'bcryptjs'
import { getPool } from '../_lib/db'
import { createSession, ensureSameOrigin, fail, json, rateLimit, readJson, safeUser, sessionCookie, cleanText, type ApiRequest, type AppUser } from '../_lib/http'

export const config = { runtime: 'nodejs' }

export default async function login(request: ApiRequest): Promise<Response> {
  if (request.method !== 'POST') return fail('Method not allowed.', 405)
  if (!ensureSameOrigin(request)) return fail('Request origin is not allowed.', 403)
  if (!rateLimit(`login:${request.headers.get('x-forwarded-for') ?? 'unknown'}`, 20, 15 * 60 * 1000)) return fail('Too many sign-in attempts. Try again later.', 429)
  const body = await readJson(request)
  if (!body) return fail('Send a valid JSON request.')
  const email = cleanText(body.email, 254).toLowerCase()
  const password = typeof body.password === 'string' ? body.password : ''
  const requestedRole = body.portal === 'staff' ? 'staff' : 'student'
  if (!email || !password) return fail('Enter your email and password.')

  try {
    const [rows] = await getPool().execute(
      'SELECT id, full_name, registration_number, email, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1',
      [email],
    )
    const user = (rows as Array<AppUser & { password_hash: string }>)[0]
    if (!user || !user.is_active || user.role !== requestedRole || !(await bcrypt.compare(password, user.password_hash))) {
      return fail('Invalid email or password for this portal.', 401)
    }
    const token = await createSession(user.id)
    return json({ user: safeUser(user) }, 200, { 'Set-Cookie': sessionCookie(token) })
  } catch (error) {
    console.error('[api/auth/login] login failed', error instanceof Error ? error.message : 'unknown error')
    return fail('Sign-in is temporarily unavailable.', 503)
  }
}
