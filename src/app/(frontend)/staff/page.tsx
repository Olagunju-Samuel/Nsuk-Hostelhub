import { sqlCurrentUser, sqlPool } from '@/lib/sql-db'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AppShell } from '@/components/AppShell'

export const dynamic = 'force-dynamic'

export default async function StaffDashboard() {
  const cookieStore = await cookies()
  const token = cookieStore.get('nsuk_session')?.value
  const request = new Request('https://localhost/', { headers: token ? { cookie: `nsuk_session=${encodeURIComponent(token)}` } : {} })
  const user = await sqlCurrentUser(request)
  if (!user || user.role !== 'staff') redirect('/staff/login')
  const [rows] = await sqlPool().execute('SELECT status, COUNT(*) AS total FROM complaints GROUP BY status')
  const totals = rows as Array<{ status: string; total: number }>
  const count = (status: string) => Number(totals.find((item) => item.status === status)?.total ?? 0)
  const counts = [['Pending', count('pending')], ['In progress', count('in_progress')], ['Resolved', count('resolved')]]
  return (
    <AppShell area="staff" user={{ fullName: user.full_name, role: user.role }}>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Hostel management</p>
      <h1 className="mt-2 text-3xl font-semibold">Complaint dashboard</h1>
      <p className="mt-3 text-sm text-stone-600">Live complaint totals from the MySQL database.</p>
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        {counts.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-stone-200 bg-white p-6">
            <p className="text-sm text-stone-500">{label}</p>
            <p className="mt-3 text-3xl font-semibold">{value}</p>
          </div>
        ))}
      </section>
      <Link href="/staff/complaints" className="mt-8 inline-block rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white">
        Open complaint queue
      </Link>
    </AppShell>
  )
}
