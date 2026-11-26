import { getPool } from '../../_lib/db'
import { cleanText, currentUser, ensureSameOrigin, fail, json, readJson, type ApiRequest } from '../../_lib/http'

export const config = { runtime: 'nodejs' }
const categories = ['plumbing', 'electricity', 'sanitation', 'damaged_facilities', 'security', 'other'] as const

export default async function complaints(request: ApiRequest): Promise<Response> {
  const user = await currentUser(request).catch(() => null)
  if (!user || user.role !== 'student') return fail('Student sign-in is required.', 401)
  try {
    if (request.method === 'GET') {
      const [rows] = await getPool().execute(
        `SELECT c.id, c.title, c.category, c.hostel_name, c.room_number, c.description, c.status, c.staff_response, c.resolved_at, c.created_at, c.updated_at
         FROM complaints c WHERE c.student_id = ? ORDER BY c.created_at DESC LIMIT 200`,
        [user.id],
      )
      return json({ data: rows }, 200, { 'Cache-Control': 'no-store' })
    }
    if (request.method !== 'POST') return fail('Method not allowed.', 405)
    if (!ensureSameOrigin(request)) return fail('Request origin is not allowed.', 403)
    const body = await readJson(request)
    if (!body) return fail('Send a valid JSON request.')
    const title = cleanText(body.title, 180)
    const category = cleanText(body.category, 40)
    const hostelName = cleanText(body.hostelName ?? body.hostel, 160)
    const roomNumber = cleanText(body.roomNumber, 50) || null
    const description = cleanText(body.description, 10000)
    if (!title || !hostelName || description.length < 20) return fail('Title, hostel, and a description of at least 20 characters are required.')
    if (!categories.includes(category as typeof categories[number])) return fail('Choose a valid complaint category.')
    const [result] = await getPool().execute(
      `INSERT INTO complaints (student_id, title, category, hostel_name, room_number, description, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [user.id, title, category, hostelName, roomNumber, description],
    )
    const insertId = (result as { insertId: number }).insertId
    const [created] = await getPool().execute(
      `SELECT id, title, category, hostel_name, room_number, description, status, staff_response, resolved_at, created_at, updated_at
       FROM complaints WHERE id = ? AND student_id = ? LIMIT 1`,
      [insertId, user.id],
    )
    return json({ complaint: (created as unknown[])[0] }, 201)
  } catch (error) {
    console.error('[api/student/complaints] request failed', error instanceof Error ? error.message : 'unknown error')
    return fail('Complaint service is temporarily unavailable.', 503)
  }
}
