import { AppShell } from '@/components/AppShell'
import { requireAppUser } from '@/lib/app-auth'

export default async function ProfilePage() {
  const user = await requireAppUser(['student'])
  const fields = [['Full name', user.full_name], ['Email', user.email], ['Registration number', user.registration_number], ['Phone', user.phone], ['Faculty', user.faculty], ['Department', user.department], ['Academic level', user.academic_level]]
  return <AppShell user={{ fullName: user.full_name, role: user.role }}><p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Account</p><h1 className="mt-2 text-3xl font-semibold">Student profile</h1><dl className="mt-8 grid max-w-3xl gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 sm:grid-cols-2">{fields.map(([label, value]) => <div key={label} className="bg-white p-5"><dt className="text-xs font-bold uppercase tracking-wider text-stone-500">{label}</dt><dd className="mt-2 text-sm font-semibold">{value || 'Not provided'}</dd></div>)}</dl></AppShell>
}
