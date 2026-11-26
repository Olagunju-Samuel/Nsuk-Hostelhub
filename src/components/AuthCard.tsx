import Link from 'next/link'
import type { ReactNode } from 'react'
import { Brand } from './Brand'

export function AuthCard({
  eyebrow,
  title,
  description,
  children,
  error,
}: {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
  error?: string
}) {
  return (
    <main className="min-h-screen bg-stone-50 lg:grid lg:grid-cols-[0.85fr_1.15fr]">
      <section className="hidden flex-col justify-between bg-emerald-950 p-12 text-white lg:flex">
        <Brand />
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-amber-300">Secure university housing</p>
          <h2 className="max-w-md text-4xl font-semibold leading-tight">One trusted place for hostel applications and support.</h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-emerald-100">Your records are protected and visible only to authorised university personnel.</p>
        </div>
        <p className="text-xs text-emerald-300">Nasarawa State University, Keffi</p>
      </section>
      <section className="flex min-h-screen items-center justify-center px-5 py-12">
        <div className="w-full max-w-xl">
          <Link href="/" className="mb-8 inline-block text-sm font-semibold text-emerald-800 lg:hidden">Back to home</Link>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-950">{title}</h1>
          <p className="mt-3 text-sm leading-6 text-stone-600">{description}</p>
          {error && <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </main>
  )
}
