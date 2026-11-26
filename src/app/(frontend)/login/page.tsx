import Link from 'next/link'
import { login } from '../actions'
import { AuthCard } from '@/components/AuthCard'

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; pending?: string }> }) {
  const { error, pending } = await searchParams
  return (
    <AuthCard eyebrow="Student access" title="Welcome back" description="Sign in with the email and password used for your student account." error={error}>
      {pending && <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">Your registration has been received. Sign-in will be enabled after an authorised administrator verifies your account.</p>}
      <form action={login} className="space-y-5">
        <input type="hidden" name="destination" value="/dashboard" />
        <div><label htmlFor="email">Email address</label><input className="mt-2" id="email" name="email" type="email" autoComplete="email" required /></div>
        <div><div className="flex justify-between"><label htmlFor="password">Password</label><Link className="text-xs font-semibold text-emerald-700" href="/password-recovery">Forgot password?</Link></div><input className="mt-2" id="password" name="password" type="password" autoComplete="current-password" required /></div>
        <button className="w-full rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-bold text-white hover:bg-emerald-900">Sign in securely</button>
      </form>
      <p className="mt-6 text-center text-sm text-stone-600">New student? <Link href="/register" className="font-bold text-emerald-800">Create an account</Link></p>
    </AuthCard>
  )
}
