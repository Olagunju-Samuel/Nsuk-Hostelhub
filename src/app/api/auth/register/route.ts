import bcrypt from 'bcryptjs'
import { apiError, inputText, jsonBody, jsonResponse, sqlPool, validSameOrigin } from '@/lib/sql-db'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  if (!validSameOrigin(request)) return apiError('Request origin is not allowed.', 403)
  const body = await jsonBody(request)
  if (!body) return apiError('Send a valid JSON request.')
  const fullName = inputText(body.fullName, 160)
  const registrationNumber = inputText(body.registrationNumber ?? body.matricNumber, 80).toUpperCase()
  const email = inputText(body.email, 254).toLowerCase()
  const password = typeof body.password === 'string' ? body.password : ''
  const confirmation = typeof body.passwordConfirmation === 'string' ? body.passwordConfirmation : typeof body.confirmPassword === 'string' ? body.confirmPassword : ''

  if (!fullName || !registrationNumber || !email || !password) return apiError('Full name, registration number, email, and password are required.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return apiError('Enter a valid email address.')
  if (password.length < 10 || password.length > 128) return apiError('Password must be 10–128 characters.')
  if (password !== confirmation) return apiError('Passwords do not match.')

  try {
    const passwordHash = await bcrypt.hash(password, 12)
    const [result] = await sqlPool().execute(
      `INSERT INTO users (full_name, registration_number, email, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, 'student', TRUE)`,
      [fullName, registrationNumber, email, passwordHash],
    )
    return jsonResponse({ message: 'Account created. You can now sign in.', id: (result as { insertId: number }).insertId }, 201)
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 'ER_DUP_ENTRY') return apiError('That email address or registration number is already registered.', 409)
    console.error('[api/auth/register]', error instanceof Error ? error.message : 'unknown failure')
    return apiError('Registration service is unavailable. Verify the database configuration and try again.', 503)
  }
}
