import { createHash, randomBytes } from 'node:crypto'
import { getPool } from './db'

export const SESSION_COOKIE = 'nsuk_session'
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7
const isProduction = process.env.NODE_ENV === 'production'

export type AppUser = {
  id: number
  full_name: string
  registration_number: string | null
  email: string
  role: 'student' | 'staff'
  is_active: number | boolean
}

export type ApiRequest = Request & { cookies?: Record<string, string> }

export function json(data: unknown, status = 200, headers?: HeadersInit): Response {
  return Response.json(data, { status, headers })
}

export function fail(message: string, status = 400): Response {
  return json({ error: message }, status)
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value = await request.json()
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null
  } catch {
    return null
  }
}

export function cleanText(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

export function cookieValue(request: ApiRequest, key: string): string | undefined {
  if (request.cookies?.[key]) return request.cookies[key]
  const cookieHeader = request.headers.get('cookie') ?? ''
  const item = cookieHeader.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${key}=`))
  if (!item) return undefined
  try { return decodeURIComponent(item.slice(key.length + 1)) } catch { return undefined }
}

export function sessionCookie(token: string, maxAge = SESSION_TTL_SECONDS): string {
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${isProduction ? '; Secure' : ''}`
}

export function ensureSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true
  try {
    return new URL(origin).host === new URL(request.url).host
  } catch {
    return false
  }
}

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const current = loginAttempts.get(key)
  if (!current || current.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (current.count >= limit) return false
  current.count += 1
  return true
}

const loginAttempts = new Map<string, { count: number; resetAt: number }>()

export async function currentUser(request: ApiRequest): Promise<AppUser | null> {
  const raw = cookieValue(request, SESSION_COOKIE)
  if (!raw) return null
  const sessionId = createHash('sha256').update(raw).digest('hex')
  const [rows] = await getPool().execute(
    `SELECT u.id, u.full_name, u.registration_number, u.email, u.role, u.is_active
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.expires_at > UTC_TIMESTAMP() AND u.is_active = TRUE LIMIT 1`,
    [sessionId],
  )
  return (rows as AppUser[])[0] ?? null
}

export async function createSession(userId: number): Promise<string> {
  const rawToken = randomBytes(32).toString('base64url')
  const sessionId = createHash('sha256').update(rawToken).digest('hex')
  await getPool().execute(
    'INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? SECOND))',
    [sessionId, userId, SESSION_TTL_SECONDS],
  )
  return rawToken
}

export async function deleteSession(request: ApiRequest): Promise<void> {
  const raw = cookieValue(request, SESSION_COOKIE)
  if (!raw) return
  const sessionId = createHash('sha256').update(raw).digest('hex')
  await getPool().execute('DELETE FROM sessions WHERE id = ?', [sessionId])
}

export function safeUser(user: AppUser) {
  return {
    id: user.id,
    fullName: user.full_name,
    registrationNumber: user.registration_number,
    email: user.email,
    role: user.role,
  }
}
