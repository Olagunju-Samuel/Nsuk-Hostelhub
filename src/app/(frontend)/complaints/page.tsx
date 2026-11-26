import { sqlCurrentUser, sqlPool } from '@/lib/sql-db'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { AppShell } from '@/components/AppShell'
import { StatusBadge } from '@/components/StatusBadge'

export const dynamic = 'force-dynamic'

export default async function ComplaintsPage({ searchParams }: { searchParams: Promise<{ success?: string }> }) {
  const cookieStore = await cookies()
  const token = cookieStore.get('nsuk_session')?.value
  const request = new Request('https://localhost/', { headers: token ? { cookie: `nsuk_session=${encodeURIComponent(token)}` } : {} })
  const user = await sqlCurrentUser(request)
  if (!user || user.role !== 'student') redirect('/login')
  const { success } = await searchParams
  const [complaintRows] = await sqlPool().execute(
    `SELECT id, title, category, hostel_name, room_number, description, status, staff_response, resolved_at, created_at, updated_at
     FROM complaints WHERE student_id = ? ORDER BY created_at DESC LIMIT 200`,
    [user.id],
  )
  const docs = complaintRows as Array<{ id: number; title: string; category: string; hostel_name: string; room_number: string | null; description: string; status: string; staff_response: string | null; resolved_at: string | null; created_at: string; updated_at: string }>
  const shellUser = { fullName: user.full_name, role: user.role }
  return (
    <AppShell user={shellUser}>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Hostel support</p><h1 className="mt-2 text-3xl font-semibold">My complaints</h1>
      {success && <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{success}</div>}
      <div className="mt-8 space-y-4">{docs.length ? docs.map((item) => <article key={item.id} className="rounded-2xl border border-stone-200 bg-white p-6"><div className="flex flex-wrap justify-between gap-4"><div><div className="flex items-center gap-2"><p className="text-xs font-bold uppercase tracking-widest text-stone-500">Complaint #{item.id}</p></div><h2 className="mt-2 text-lg font-semibold">{item.title}</h2><p className="mt-2 text-xs text-stone-500">{item.category.replaceAll('_', ' ')} · {item.hostel_name}{item.room_number ? ` · Room ${item.room_number}` : ''} · {new Date(item.created_at).toLocaleString('en-NG')}</p><p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600">{item.description}</p></div><StatusBadge status={item.status} /></div>{item.staff_response && <div className={`mt-5 rounded-xl p-4 ${item.status === 'resolved' ? 'bg-emerald-50' : 'bg-stone-50'}`}><p className="text-xs font-bold uppercase tracking-widest text-emerald-800">Management response{item.resolved_at ? ` · Resolved ${new Date(item.resolved_at).toLocaleString('en-NG')}` : ''}</p><p className="mt-2 text-sm text-stone-800">{item.staff_response}</p></div>}</article>) : <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-600">No complaints submitted.</div>}</div>
    </AppShell>
  )
}
