import { apiError, inputText, jsonBody, jsonResponse, sqlCurrentUser, sqlPool, validSameOrigin } from '@/lib/sql-db'

export const runtime = 'nodejs'
const categories = ['plumbing', 'electricity', 'sanitation', 'damaged_facilities', 'security', 'other']

export async function GET(request: Request) {
  try {
    const user = await sqlCurrentUser(request)
    if (!user || user.role !== 'student') return apiError('Student sign-in is required.', 401)
    const [rows] = await sqlPool().execute(
      `SELECT c.id, c.title, c.category, c.hostel_name, c.room_number, c.description, c.status, c.staff_response, c.resolved_at, c.created_at, c.updated_at
       FROM complaints c WHERE c.student_id = ? ORDER BY c.created_at DESC LIMIT 200`,
      [user.id],
    )
    return jsonResponse({ data: rows }, 200, { 'Cache-Control': 'no-store' })
  } catch (error) {
    console.error('[api/student/complaints GET]', error instanceof Error ? error.message : 'unknown failure')
    return apiError('Complaint service is unavailable.', 503)
  }
}

export async function POST(request: Request) {
  if (!validSameOrigin(request)) return apiError('Request origin is not allowed.', 403)
  try {
    const user = await sqlCurrentUser(request)
    if (!user || user.role !== 'student') return apiError('Student sign-in is required.', 401)
    const body = await jsonBody(request)
    if (!body) return apiError('Send a valid JSON request.')
    const title = inputText(body.title ?? body.subject, 180)
    const category = inputText(body.category, 40).toLowerCase().replaceAll(' ', '_')
    const hostelName = inputText(body.hostelName ?? body.hostel, 160)
    const roomNumber = inputText(body.roomNumber ?? body.roomInformation, 50) || null
    const description = inputText(body.description, 10000)
    if (!title || !hostelName || description.length < 20) return apiError('Title, hostel, and a description of at least 20 characters are required.')
    if (!categories.includes(category)) return apiError('Choose a valid complaint category.')
    const [result] = await sqlPool().execute(
      `INSERT INTO complaints (student_id, title, category, hostel_name, room_number, description, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [user.id, title, category, hostelName, roomNumber, description],
    )
    const id = (result as { insertId: number }).insertId
    const [created] = await sqlPool().execute(
      `SELECT id, title, category, hostel_name, room_number, description, status, staff_response, resolved_at, created_at, updated_at
       FROM complaints WHERE id = ? AND student_id = ? LIMIT 1`,
      [id, user.id],
    )
    return jsonResponse({ complaint: (created as unknown[])[0] }, 201)
  } catch (error) {
    console.error('[api/student/complaints POST]', error instanceof Error ? error.message : 'unknown failure')
    return apiError('Complaint service is unavailable.', 503)
  }
}
