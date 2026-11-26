import { login } from '../../actions'
import { AuthCard } from '@/components/AuthCard'

export default async function StaffLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  return (
    <AuthCard eyebrow="Hostel staff portal" title="Staff sign in" description="Access is limited to authorized hostel management personnel." error={error}>
      <form action={login} className="space-y-5">
        <input type="hidden" name="destination" value="/staff" />
        <input type="hidden" name="portal" value="staff" />
        <div><label htmlFor="email">Staff email</label><input className="mt-2" id="email" name="email" type="email" autoComplete="username" required /></div>
        <div><label htmlFor="password">Password</label><input className="mt-2" id="password" name="password" type="password" autoComplete="current-password" required /></div>
        <button className="w-full rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-bold text-white">Open staff workspace</button>
      </form>
    </AuthCard>
  )
}
