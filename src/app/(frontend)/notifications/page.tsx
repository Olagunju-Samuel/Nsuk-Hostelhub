import config from '@payload-config'
import { getPayload } from 'payload'
import { AppShell } from '@/components/AppShell'
import { requireAppUser } from '@/lib/app-auth'

export default async function NotificationsPage() {
  const user = await requireAppUser(['student'])
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'notifications', overrideAccess: false, user, limit: 50, sort: '-createdAt' })
  return <AppShell user={user as { fullName?: string; role?: string }}><p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Updates</p><h1 className="mt-2 text-3xl font-semibold">Notifications</h1><div className="mt-8 space-y-3">{docs.length ? docs.map((item) => <article key={item.id} className="rounded-2xl border border-stone-200 bg-white p-5"><h2 className="font-semibold">{item.title}</h2><p className="mt-2 text-sm leading-6 text-stone-600">{item.message}</p><p className="mt-3 text-xs text-stone-400">{new Date(item.createdAt).toLocaleString('en-NG')}</p></article>) : <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-sm text-stone-600">You have no notifications.</div>}</div></AppShell>
}
