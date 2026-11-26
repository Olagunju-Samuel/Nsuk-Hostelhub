import config from '@payload-config'
import { getPayload } from 'payload'
import { AppShell } from '@/components/AppShell'
import { StatusBadge } from '@/components/StatusBadge'
import { requireAppUser } from '@/lib/app-auth'

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<{ success?: string }> }) {
  const user = await requireAppUser(['student'])
  const { success } = await searchParams
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'accommodation-applications', overrideAccess: false, user, limit: 50, sort: '-createdAt', depth: 2 })
  return (
    <AppShell user={user as { fullName?: string; role?: string }}>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Accommodation</p><h1 className="mt-2 text-3xl font-semibold">My applications</h1>
      {success && <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{success}</div>}
      <div className="mt-8 space-y-4">
        {docs.length ? docs.map((item) => {
          const hostel = typeof item.hostel === 'string' ? null : item.hostel
          const bed = typeof item.allocatedBed === 'string' ? null : item.allocatedBed
          return <article key={item.id} className="rounded-2xl border border-stone-200 bg-white p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-stone-500">{item.reference}</p><h2 className="mt-2 text-lg font-semibold">{hostel?.name ?? 'Hostel option'}</h2></div><StatusBadge status={item.status} /></div><dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3"><div><dt className="text-stone-500">Session</dt><dd className="mt-1 font-semibold">{item.academicSession}</dd></div><div><dt className="text-stone-500">Submitted</dt><dd className="mt-1 font-semibold">{new Date(item.createdAt).toLocaleDateString('en-NG')}</dd></div><div><dt className="text-stone-500">Bed allocation</dt><dd className="mt-1 font-semibold">{bed?.bedLabel ?? 'Not allocated'}</dd></div></dl>{item.decisionNotes && <p className="mt-5 border-t border-stone-100 pt-4 text-sm text-stone-600">{item.decisionNotes}</p>}</article>
        }) : <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-600">You have not submitted an accommodation application.</div>}
      </div>
    </AppShell>
  )
}
