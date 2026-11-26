import { AppShell } from '@/components/AppShell'
import { requireAppUser } from '@/lib/app-auth'

export default async function ProfilePage() {
  const user = await requireAppUser(['student'])
  const profile = user as { fullName?: string; role?: string; email?: string; matricNumber?: string; phone?: string; faculty?: string; department?: string; academicLevel?: string }
  const fields = [['Full name', profile.fullName], ['Email', profile.email], ['Matriculation number', profile.matricNumber], ['Phone', profile.phone], ['Faculty', profile.faculty], ['Department', profile.department], ['Academic level', profile.academicLevel]]
  return <AppShell user={profile}><p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Account</p><h1 className="mt-2 text-3xl font-semibold">Student profile</h1><dl className="mt-8 grid max-w-3xl gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 sm:grid-cols-2">{fields.map(([label, value]) => <div key={label} className="bg-white p-5"><dt className="text-xs font-bold uppercase tracking-wider text-stone-500">{label}</dt><dd className="mt-2 text-sm font-semibold">{value || 'Not provided'}</dd></div>)}</dl></AppShell>
}
