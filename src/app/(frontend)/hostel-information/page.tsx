import Link from 'next/link'

export default function HostelInformationPage() {
  return (
    <main className="min-h-screen bg-stone-50 px-5 py-16">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-sm font-bold text-emerald-800">Nsuk HostelHub</Link>
        <p className="mt-16 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Application guidance</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Accommodation is open to every official academic level.</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-stone-600">Eligibility does not guarantee a bed. Students see only active options permitted by university policy, and final allocation depends on verified availability.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {[
            ['Before applying', 'Create a student account using accurate details and review available hostel options after signing in.'],
            ['After submission', 'Keep your application reference. Status moves through Pending, Under Review, Approved, Declined, or Allocated.'],
            ['Allocation', 'Only an authorised administrator can approve and assign an available room and bed space.'],
            ['Important', 'Hostel names, fees, dates, and availability are shown only after authorised staff enter verified records.'],
          ].map(([title, copy]) => <section key={title} className="rounded-2xl border border-stone-200 bg-white p-6"><h2 className="font-semibold">{title}</h2><p className="mt-3 text-sm leading-6 text-stone-600">{copy}</p></section>)}
        </div>
        <Link href="/register" className="mt-10 inline-block rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-bold text-white">Create student account</Link>
      </div>
    </main>
  )
}
