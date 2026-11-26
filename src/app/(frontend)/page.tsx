import Link from 'next/link'
import { PublicHeader } from '@/components/PublicHeader'

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-emerald-950 text-white">
        <PublicHeader />
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,#fbbf24_0,transparent_28%),radial-gradient(circle_at_90%_80%,#10b981_0,transparent_30%)]" />
        <div className="relative mx-auto grid min-h-[720px] max-w-7xl items-center gap-16 px-5 pb-20 pt-32 lg:grid-cols-[1.1fr_.9fr] lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300">Official accommodation portal</p>
            <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-6xl">Your hostel journey, managed with clarity.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-emerald-100">Apply for university accommodation, follow every decision, and report hostel issues from one secure account.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/register" className="rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-bold text-emerald-950 shadow-lg shadow-black/10 hover:bg-amber-300">Create student account</Link>
              <Link href="/login" className="rounded-xl border border-white/30 px-5 py-3.5 text-sm font-bold hover:bg-white/10">Sign in</Link>
            </div>
          </div>
          <div className="rounded-[2rem] border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur">
            <div className="rounded-3xl bg-stone-50 p-6 text-stone-950">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">How it works</p>
                  <h2 className="mt-2 text-2xl font-semibold">A transparent process</h2>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">All levels</span>
              </div>
              <ol className="mt-8 space-y-5">
                {['Create and verify your student profile', 'Choose an eligible available hostel', 'Track review and allocation status', 'Report and follow up hostel issues'].map((item, index) => (
                  <li key={item} className="flex gap-4 border-b border-stone-200 pb-5 last:border-0">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-900 text-xs font-bold text-white">{index + 1}</span>
                    <span className="pt-1 text-sm font-medium">{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-stone-50 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">Built around student needs</p>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {[
              ['Accommodation', 'View only university-approved options backed by current availability.'],
              ['Complaint tracking', 'Receive a reference and follow every response through resolution.'],
              ['Privacy and control', 'Student, staff, and administrator access are kept strictly separate.'],
            ].map(([title, copy]) => (
              <article key={title} className="rounded-2xl border border-stone-200 bg-white p-7">
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="mt-3 text-sm leading-6 text-stone-600">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
