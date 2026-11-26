import { getPool } from '../../_lib/db'
import { cleanText, currentUser, ensureSameOrigin, fail, json, readJson, type ApiRequest } from '../../_lib/http'
import { inTransaction } from '../../_lib/db'

export const config = { runtime: 'nodejs' }
const statuses = ['pending', 'in_progress', 'resolved'] as const

export default async function complaints(request: ApiRequest): Promise<Response> {
  const user = await currentUser(request).catch(() => null)
  if (!user || user.role !== 'staff') return fail('Hostel staff access is required.', 403)
  try {
    if (request.method === 'GET') {
      const url = new URL(request.url)
      const status = cleanText(url.searchParams.get('status'), 30)
      const category = cleanText(url.searchParams.get('category'), 40)
      const clauses: string[] = []
      const values: string[] = []
      if (statuses.includes(status as typeof statuses[number])) { clauses.push('c.status = ?'); values.push(status) }
      if (category) { clauses.push('c.category = ?'); values.push(category) }
      const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
      const [rows] = await getPool().execute(
        `SELECT c.id, c.title, c.category, c.hostel_name, c.room_number, c.description, c.status, c.staff_response, c.resolved_at, c.created_at, c.updated_at, u.full_name AS student_name, u.registration_number
         FROM complaints c JOIN users u ON u.id = c.student_id ${where} ORDER BY c.created_at DESC LIMIT 300`,
        values,
      )
      return json({ data: rows }, 200, { 'Cache-Control': 'no-store' })
    }
    if (request.method !== 'PATCH') return fail('Method not allowed.', 405)
    if (!ensureSameOrigin(request)) return fail('Request origin is not allowed.', 403)
    const id = Number(new URL(request.url).searchParams.get('id'))
    if (!Number.isSafeInteger(id) || id < 1) return fail('A valid complaint ID is required.')
    const body = await readJson(request)
    if (!body) return fail('Send a valid JSON request.')
    const status = cleanText(body.status, 20)
    const response = cleanText(body.response ?? body.staffResponse, 10000)
    if (!statuses.includes(status as typeof statuses[number])) return fail('Choose a valid complaint status.')
    if (!response) return fail('A staff response is required for every complaint update.')
    if (status === 'resolved' && response.length < 10) return fail('Add a meaningful resolution response before marking resolved.')

    const result = await inTransaction(async (connection) => {
      const [rows] = await connection.execute('SELECT id, status FROM complaints WHERE id = ? FOR UPDATE', [id])
      const current = (rows as Array<{ id: number; status: typeof statuses[number] }>)[0]
      if (!current) return null
      await connection.execute(
        `UPDATE complaints SET status = ?, staff_response = ?, assigned_staff_id = ?, resolved_at = ? WHERE id = ?`,
        [status, response, user.id, status === 'resolved' ? new Date() : null, id],
      )
      await connection.execute(
        `INSERT INTO complaint_updates (complaint_id, staff_id, previous_status, new_status, response) VALUES (?, ?, ?, ?, ?)`,
        [id, user.id, current.status, status, response],
      )
      const [updated] = await connection.execute(
        `SELECT id, title, category, hostel_name, room_number, description, status, staff_response, resolved_at, created_at, updated_at FROM complaints WHERE id = ?`,
        [id],
      )
      return (updated as unknown[])[0]
    })
    if (!result) return fail('Complaint not found.', 404)
    return json({ complaint: result })
  } catch (error) {
    console.error('[api/staff/complaints] request failed', error instanceof Error ? error.message : 'unknown error')
    return fail('Complaint management is temporarily unavailable.', 503)
  }
}
