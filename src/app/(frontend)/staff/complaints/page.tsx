import { sqlCurrentUser, sqlPool } from '@/lib/sql-db'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { updateComplaint } from '../../actions'
import { AppShell } from '@/components/AppShell'
import { StatusBadge } from '@/components/StatusBadge'

export const dynamic = 'force-dynamic'

export default async function StaffComplaintsPage({ searchParams }: { searchParams: Promise<{ success?: string; status?: string; category?: string }> }) {
  const cookieStore = await cookies()
  const token = cookieStore.get('nsuk_session')?.value
  const request = new Request('https://localhost/', { headers: token ? { cookie: `nsuk_session=${encodeURIComponent(token)}` } : {} })
  const user = await sqlCurrentUser(request)
  if (!user || user.role !== 'staff') redirect('/staff/login')
  const { success, status, category } = await searchParams
  const filters: string[] = []
  const values: string[] = []
  if (['pending', 'in_progress', 'resolved'].includes(status ?? '')) { filters.push('c.status = ?'); values.push(status!) }
  if (['plumbing', 'electricity', 'sanitation', 'damaged_facilities', 'security', 'other'].includes(category ?? '')) { filters.push('c.category = ?'); values.push(category!) }
  const [complaintRows] = await sqlPool().execute(
    `SELECT c.id, c.title, c.category, c.hostel_name, c.room_number, c.description, c.status, c.staff_response, c.resolved_at, c.created_at, u.full_name AS student_name, u.registration_number
     FROM complaints c JOIN users u ON u.id = c.student_id ${filters.length ? `WHERE ${filters.join(' AND ')}` : ''} ORDER BY c.created_at DESC LIMIT 300`,
    values,
  )
  const docs = complaintRows as Array<{ id: number; title: string; category: string; hostel_name: string; room_number: string | null; description: string; status: string; staff_response: string | null; resolved_at: string | null; created_at: string; student_name: string; registration_number: string }>
  const total = docs.length
  const pending = docs.filter((item) => item.status === 'pending').length
  const inProgress = docs.filter((item) => item.status === 'in_progress').length
  const resolved = docs.filter((item) => item.status === 'resolved').length
  const shellUser = { fullName: user.full_name, role: user.role }
  return <AppShell area="staff" user={shellUser}><p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Hostel management</p><h1 className="mt-2 text-3xl font-semibold">Complaint queue</h1>{success && <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{success}</div>}<section className="mt-6 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-white p-4">Pending <strong className="ml-2">{pending}</strong></div><div className="rounded-xl bg-white p-4">In progress <strong className="ml-2">{inProgress}</strong></div><div className="rounded-xl bg-white p-4">Resolved <strong className="ml-2">{resolved}</strong></div></section><form className="mt-6 flex flex-wrap gap-3" method="get"><select name="status" defaultValue={status ?? ''} className="rounded-xl border p-3"><option value="">All statuses</option><option value="pending">Pending</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select><select name="category" defaultValue={category ?? ''} className="rounded-xl border p-3"><option value="">All categories</option>{['plumbing', 'electricity', 'sanitation', 'damaged_facilities', 'security', 'other'].map((value) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}</select><button className="rounded-xl border px-4 py-3">Filter</button><a href="/staff/complaints" className="rounded-xl border px-4 py-3">Refresh</a></form><p className="mt-3 text-xs text-stone-500">Showing {total} latest records. Refresh the page to load newly submitted complaints.</p><div className="mt-6 space-y-5">{docs.length ? docs.map((item) => <article key={item.id} className="rounded-2xl border border-stone-200 bg-white p-6"><div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-stone-500">Complaint #{item.id} · {item.category.replaceAll('_', ' ')}</p><h2 className="mt-2 text-lg font-semibold">{item.title}</h2><p className="mt-2 text-sm text-stone-600">{item.student_name} · {item.registration_number}</p><p className="mt-1 text-sm text-stone-600">{item.hostel_name}{item.room_number ? ` · Room ${item.room_number}` : ''} · {new Date(item.created_at).toLocaleString('en-NG')}</p><p className="mt-3 max-w-2xl text-sm leading-6 text-stone-700">{item.description}</p></div><StatusBadge status={item.status} /></div>{item.staff_response && <p className="mt-4 rounded-lg bg-stone-50 p-3 text-sm">Previous response: {item.staff_response}</p>}<form action={updateComplaint} className="mt-6 grid gap-4 border-t border-stone-100 pt-5 sm:grid-cols-2"><input type="hidden" name="complaint" value={item.id} /><div><label>Status</label><select className="mt-2" name="status" defaultValue={item.status}><option value="pending">Pending</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></div><div className="sm:col-span-2"><label>Management response</label><textarea className="mt-2 min-h-24" name="publicResponse" required minLength={item.status === 'resolved' ? 10 : 1} defaultValue={item.staff_response ?? ''} /></div><button className="rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white sm:w-fit">Save response and status</button></form></article>) : <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-600">No complaints match these filters.</div>}</div></AppShell>
}
