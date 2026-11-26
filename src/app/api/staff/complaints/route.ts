import { apiError, inputText, jsonBody, jsonResponse, sqlCurrentUser, sqlPool, sqlTransaction, validSameOrigin } from '@/lib/sql-db'

export const runtime = 'nodejs'
const statuses = ['pending', 'in_progress', 'resolved']

export async function GET(request: Request) {
  try {
    const user = await sqlCurrentUser(request)
    if (!user || user.role !== 'staff') return apiError('Hostel staff access is required.', 403)
    const url = new URL(request.url)
    const status = inputText(url.searchParams.get('status'), 30)
    const category = inputText(url.searchParams.get('category'), 40).toLowerCase().replaceAll(' ', '_')
    const clauses: string[] = []
    const values: string[] = []
    if (statuses.includes(status)) { clauses.push('c.status = ?'); values.push(status) }
    if (category) { clauses.push('c.category = ?'); values.push(category) }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
    const [rows] = await sqlPool().execute(
      `SELECT c.id, c.title, c.category, c.hostel_name, c.room_number, c.description, c.status, c.staff_response, c.resolved_at, c.created_at, c.updated_at, u.full_name AS student_name, u.registration_number
       FROM complaints c JOIN users u ON u.id = c.student_id ${where} ORDER BY c.created_at DESC LIMIT 300`,
      values,
    )
    return jsonResponse({ data: rows }, 200, { 'Cache-Control': 'no-store' })
  } catch (error) {
    console.error('[api/staff/complaints GET]', error instanceof Error ? error.message : 'unknown failure')
    return apiError('Complaint management is unavailable.', 503)
  }
}

export async function PATCH(request: Request) {
  if (!validSameOrigin(request)) return apiError('Request origin is not allowed.', 403)
  try {
    const user = await sqlCurrentUser(request)
    if (!user || user.role !== 'staff') return apiError('Hostel staff access is required.', 403)
    const id = Number(new URL(request.url).searchParams.get('id'))
    if (!Number.isSafeInteger(id) || id < 1) return apiError('A valid complaint ID is required.')
    const body = await jsonBody(request)
    if (!body) return apiError('Send a valid JSON request.')
    const status = inputText(body.status, 20)
    const response = inputText(body.response ?? body.staffResponse ?? body.publicResponse, 10000)
    if (!statuses.includes(status)) return apiError('Choose a valid complaint status.')
    if (!response) return apiError('A staff response is required for complaint updates.')
    if (status === 'resolved' && response.length < 10) return apiError('Add a meaningful resolution response before marking resolved.')

    const result = await sqlTransaction(async (connection) => {
      const [rows] = await connection.execute('SELECT id, status FROM complaints WHERE id = ? FOR UPDATE', [id])
      const current = (rows as Array<{ id: number; status: string }>)[0]
      if (!current) return null
      await connection.execute(
        'UPDATE complaints SET status = ?, staff_response = ?, assigned_staff_id = ?, resolved_at = ? WHERE id = ?',
        [status, response, user.id, status === 'resolved' ? new Date() : null, id],
      )
      await connection.execute(
        'INSERT INTO complaint_updates (complaint_id, staff_id, previous_status, new_status, response) VALUES (?, ?, ?, ?, ?)',
        [id, user.id, current.status, status, response],
      )
      const [updated] = await connection.execute(
        'SELECT id, title, category, hostel_name, room_number, description, status, staff_response, resolved_at, created_at, updated_at FROM complaints WHERE id = ?',
        [id],
      )
      return (updated as unknown[])[0]
    })
    if (!result) return apiError('Complaint not found.', 404)
    return jsonResponse({ complaint: result })
  } catch (error) {
    console.error('[api/staff/complaints PATCH]', error instanceof Error ? error.message : 'unknown failure')
    return apiError('Complaint management is unavailable.', 503)
  }
}
