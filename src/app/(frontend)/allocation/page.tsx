import config from '@payload-config'
import { getPayload } from 'payload'
import { AppShell } from '@/components/AppShell'
import { requireAppUser } from '@/lib/app-auth'

export default async function AllocationPage() {
  const user = await requireAppUser(['student'])
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'accommodation-applications', overrideAccess: false, user, where: { status: { equals: 'allocated' } }, limit: 1, depth: 2 })
  const allocation = docs[0]
  const hostel = allocation && typeof allocation.hostel !== 'string' ? allocation.hostel : null
  const bed = allocation && typeof allocation.allocatedBed !== 'string' ? allocation.allocatedBed : null
  return <AppShell user={user as { fullName?: string; role?: string }}><p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Accommodation</p><h1 className="mt-2 text-3xl font-semibold">My allocated hostel</h1>{allocation ? <div className="mt-8 max-w-2xl rounded-2xl border border-emerald-200 bg-white p-7"><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">{allocation.reference}</p><h2 className="mt-3 text-2xl font-semibold">{hostel?.name}</h2><p className="mt-3 text-sm text-stone-600">Bed space: <strong>{bed?.bedLabel}</strong></p></div> : <div className="mt-8 max-w-2xl rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-sm text-stone-600">You do not have an active hostel allocation.</div>}</AppShell>
}
