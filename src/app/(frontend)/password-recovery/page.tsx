import Link from 'next/link'
import { AuthCard } from '@/components/AuthCard'

export default function PasswordRecoveryPage() {
  return (
    <AuthCard eyebrow="Account recovery" title="Recover your account" description="Automated recovery email is not enabled until the university configures an approved email delivery provider.">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
        Contact the authorised hostel administration office with your matriculation number and valid identification. Staff will verify your identity before resetting access.
      </div>
      <Link href="/login" className="mt-6 inline-block text-sm font-bold text-emerald-800">Return to sign in</Link>
    </AuthCard>
  )
}
