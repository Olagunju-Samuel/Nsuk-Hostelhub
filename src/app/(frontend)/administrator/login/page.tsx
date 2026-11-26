import { login } from '../../actions'
import { AuthCard } from '@/components/AuthCard'

export default async function AdministratorLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  return (
    <AuthCard eyebrow="Restricted access" title="Administrator sign in" description="Administrative access is available only to accounts provisioned by authorised university personnel." error={error}>
      <form action={login} className="space-y-5">
        <input type="hidden" name="destination" value="/administrator" />
        <div><label htmlFor="email">Administrator email</label><input className="mt-2" id="email" name="email" type="email" required /></div>
        <div><label htmlFor="password">Password</label><input className="mt-2" id="password" name="password" type="password" required /></div>
        <button className="w-full rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-bold text-white">Continue securely</button>
      </form>
    </AuthCard>
  )
}
