import { submitComplaint } from '../../actions'
import { AppShell } from '@/components/AppShell'
import { requireAppUser } from '@/lib/app-auth'

export default async function NewComplaintPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireAppUser(['student'])
  const { error } = await searchParams
  return (
    <AppShell user={{ fullName: user.full_name, role: user.role }}>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Hostel support</p><h1 className="mt-2 text-3xl font-semibold">Submit a complaint</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600">For immediate danger, contact university security first. Your report is sent to authorized hostel management.</p>
      {error && <div className="mt-6 max-w-2xl rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
      <form action={submitComplaint} className="mt-8 grid max-w-2xl gap-5 rounded-2xl border border-stone-200 bg-white p-7 sm:grid-cols-2">
        <div className="sm:col-span-2"><label htmlFor="subject">Complaint title</label><input className="mt-2" id="subject" name="subject" maxLength={180} required /></div>
        <div><label htmlFor="category">Category</label><select className="mt-2" id="category" name="category" required><option value="">Select</option><option value="plumbing">Plumbing</option><option value="electricity">Electricity</option><option value="sanitation">Sanitation</option><option value="damaged facilities">Damaged facilities</option><option value="security">Security</option><option value="other">Other hostel problem</option></select></div>
        <div><label htmlFor="hostel">Hostel/location</label><input className="mt-2" id="hostel" name="hostel" maxLength={160} required /></div>
        <div><label htmlFor="roomInformation">Room number (optional)</label><input className="mt-2" id="roomInformation" name="roomInformation" maxLength={50} /></div>
        <div className="sm:col-span-2"><label htmlFor="description">Description</label><textarea className="mt-2 min-h-36" id="description" name="description" minLength={20} maxLength={10000} required /></div>
        <button className="rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-bold text-white sm:col-span-2">Submit complaint</button>
      </form>
    </AppShell>
  )
}
