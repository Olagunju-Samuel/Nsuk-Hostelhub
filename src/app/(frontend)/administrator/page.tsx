import config from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'
import { AppShell } from '@/components/AppShell'
import { requireAppUser } from '@/lib/app-auth'

export default async function AdministratorDashboard() {
  const user = await requireAppUser(['administrator'])
  const payload = await getPayload({ config })
  const [hostels, beds, applications, complaints] = await Promise.all([
    payload.count({ collection: 'hostels', overrideAccess: false, user }),
    payload.count({ collection: 'bed-spaces', overrideAccess: false, user, where: { status: { equals: 'available' } } }),
    payload.count({ collection: 'accommodation-applications', overrideAccess: false, user, where: { status: { in: ['pending', 'under-review'] } } }),
    payload.count({ collection: 'complaints', overrideAccess: false, user, where: { status: { not_in: ['resolved', 'closed'] } } }),
  ])
  const cards = [['Hostel records', hostels.totalDocs], ['Available beds', beds.totalDocs], ['Pending applications', applications.totalDocs], ['Open complaints', complaints.totalDocs]]
  return <AppShell area="administrator" user={user as { fullName?: string; role?: string }}><p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Administration</p><h1 className="mt-2 text-3xl font-semibold">System overview</h1><p className="mt-3 text-sm text-stone-600">Live totals from the connected operational database.</p><section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value]) => <div key={label} className="rounded-2xl border border-stone-200 bg-white p-6"><p className="text-sm text-stone-500">{label}</p><p className="mt-3 text-3xl font-semibold">{value}</p></div>)}</section><div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6"><h2 className="text-lg font-semibold">Record management</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">Use the secured management console to maintain hostels, rooms, beds, categories, users, applications, and complaint records.</p><Link href="/admin" className="mt-5 inline-block rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white">Open management console</Link></div></AppShell>
}
