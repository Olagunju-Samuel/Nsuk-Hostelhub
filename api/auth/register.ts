import bcrypt from 'bcryptjs'
import { getPool } from '../_lib/db'
import { cleanText, ensureSameOrigin, fail, json, rateLimit, readJson, type ApiRequest } from '../_lib/http'

export const config = { runtime: 'nodejs' }

export default async function register(request: ApiRequest): Promise<Response> {
  if (request.method !== 'POST') return fail('Method not allowed.', 405)
  if (!ensureSameOrigin(request)) return fail('Request origin is not allowed.', 403)
  if (!rateLimit(`register:${request.headers.get('x-forwarded-for') ?? 'unknown'}`, 8, 60 * 60 * 1000)) return fail('Too many registration attempts. Try again later.', 429)
  const body = await readJson(request)
  if (!body) return fail('Send a valid JSON request.')
  const fullName = cleanText(body.fullName, 160)
  const registrationNumber = cleanText(body.registrationNumber ?? body.matricNumber, 80).toUpperCase()
  const email = cleanText(body.email, 254).toLowerCase()
  const password = typeof body.password === 'string' ? body.password : ''
  const confirmation = typeof body.passwordConfirmation === 'string' ? body.passwordConfirmation : typeof body.confirmPassword === 'string' ? body.confirmPassword : ''

  if (!fullName || !registrationNumber || !email || !password) return fail('Full name, registration number, email, and password are required.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Enter a valid email address.')
  if (password.length < 10 || password.length > 128) return fail('Password must be 10–128 characters.')
  if (password !== confirmation) return fail('Passwords do not match.')

  try {
    const passwordHash = await bcrypt.hash(password, 12)
    const [result] = await getPool().execute(
      `INSERT INTO users (full_name, registration_number, email, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, 'student', TRUE)`,
      [fullName, registrationNumber, email, passwordHash],
    )
    return json({ message: 'Account created. You can now sign in.', id: (result as { insertId: number }).insertId }, 201)
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 'ER_DUP_ENTRY') {
      return fail('That email address or registration number is already registered.', 409)
    }
    console.error('[api/auth/register] registration failed', error instanceof Error ? error.message : 'unknown error')
    return fail('Account registration is temporarily unavailable.', 503)
  }
}
