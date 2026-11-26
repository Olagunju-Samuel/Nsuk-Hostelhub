import { sqlCurrentUser, sqlPool } from '@/lib/sql-db'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { AppShell } from '@/components/AppShell'
import { StatusBadge } from '@/components/StatusBadge'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('nsuk_session')?.value
  const request = new Request('https://localhost/', { headers: token ? { cookie: `nsuk_session=${encodeURIComponent(token)}` } : {} })
  const user = await sqlCurrentUser(request)
  if (!user || user.role !== 'student') redirect('/login')
  const [rows] = await sqlPool().execute(
    `SELECT id, title, category, hostel_name, room_number, status, staff_response, resolved_at, created_at
     FROM complaints WHERE student_id = ? ORDER BY created_at DESC LIMIT 10`,
    [user.id],
  )
  const complaints = rows as Array<{ id: number; title: string; category: string; hostel_name: string; room_number: string | null; status: string; staff_response: string | null; resolved_at: string | null; created_at: string }>
  return (
    <AppShell user={{ fullName: user.full_name, role: user.role }}>
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Student dashboard</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Welcome, {user.full_name.split(' ')[0]}</h1><p className="mt-2 text-sm text-stone-600">{user.registration_number} · {user.email}</p></div><Link href="/complaints/new" className="rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white">Submit a complaint</Link></div>
      <section className="mt-9 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border border-stone-200 bg-white p-6"><p className="text-sm text-stone-500">Total complaints</p><p className="mt-3 text-3xl font-semibold">{complaints.length}</p></div><div className="rounded-2xl border border-stone-200 bg-white p-6"><p className="text-sm text-stone-500">Awaiting action</p><p className="mt-3 text-3xl font-semibold">{complaints.filter((item) => item.status === 'pending').length}</p></div><div className="rounded-2xl border border-stone-200 bg-white p-6"><p className="text-sm text-stone-500">Resolved</p><p className="mt-3 text-3xl font-semibold">{complaints.filter((item) => item.status === 'resolved').length}</p></div></section>
      <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-6"><div className="flex justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Hostel support</p><h2 className="mt-2 text-xl font-semibold">Your recent complaints</h2></div><Link href="/complaints" className="text-sm font-bold text-emerald-800">View all</Link></div>{complaints.length ? <div className="mt-5 space-y-3">{complaints.map((item) => <article key={item.id} className="rounded-xl border border-stone-100 p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold">{item.title}</h3><p className="mt-1 text-xs text-stone-500">{item.category.replaceAll('_', ' ')} · {item.hostel_name}{item.room_number ? ` · Room ${item.room_number}` : ''} · {new Date(item.created_at).toLocaleDateString('en-NG')}</p></div><StatusBadge status={item.status} /></div>{item.staff_response && <p className="mt-3 text-sm text-stone-700">Management: {item.staff_response}</p>}</article>)}</div> : <div className="mt-6 rounded-xl bg-stone-50 p-5 text-sm text-stone-600">No complaints yet. Submit a report to get started.</div>}</section>
    </AppShell>
  )
}
