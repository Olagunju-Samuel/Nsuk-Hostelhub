import config from '@payload-config'
import { getPayload } from 'payload'
import { submitApplication } from '../../actions'
import { AppShell } from '@/components/AppShell'
import { requireAppUser } from '@/lib/app-auth'

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireAppUser(['student'])
  const { error } = await searchParams
  const payload = await getPayload({ config })
  const { docs: hostels } = await payload.find({
    collection: 'hostels',
    overrideAccess: false,
    user,
    where: { active: { equals: true } },
    limit: 100,
    sort: 'name',
  })
  return (
    <AppShell user={user as { fullName?: string; role?: string }}>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Accommodation</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Apply for hostel accommodation</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600">Submitting an application does not reserve a bed. An administrator will review eligibility and verified availability.</p>
      {error && <div className="mt-6 max-w-2xl rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
      {!hostels.length ? (
        <div className="mt-8 max-w-2xl rounded-2xl border border-stone-200 bg-white p-7"><h2 className="font-semibold">No accommodation options are available</h2><p className="mt-2 text-sm leading-6 text-stone-600">Authorised administrators have not published active hostel records. Please check again later.</p></div>
      ) : (
        <form action={submitApplication} className="mt-8 max-w-2xl space-y-5 rounded-2xl border border-stone-200 bg-white p-7">
          <div><label htmlFor="hostel">Preferred hostel</label><select className="mt-2" id="hostel" name="hostel" required><option value="">Select an available option</option>{hostels.map((hostel) => <option key={hostel.id} value={hostel.id}>{hostel.name} ({hostel.category})</option>)}</select></div>
          <div><label htmlFor="academicSession">Academic session</label><input className="mt-2" id="academicSession" name="academicSession" placeholder="Enter the official session" required /></div>
          <div><label htmlFor="reason">Reason for application</label><textarea className="mt-2 min-h-32" id="reason" name="reason" minLength={20} required /></div>
          <button className="rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-bold text-white">Submit application</button>
        </form>
      )}
    </AppShell>
  )
}
