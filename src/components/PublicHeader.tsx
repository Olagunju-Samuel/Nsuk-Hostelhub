import Link from 'next/link'
import { Brand } from './Brand'

export function PublicHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
        <Brand />
        <nav className="hidden items-center gap-8 text-sm font-medium text-emerald-50 md:flex">
          <Link href="/hostel-information" className="hover:text-white">Hostel information</Link>
          <Link href="/staff/login" className="hover:text-white">Staff portal</Link>
          <Link href="/login" className="rounded-xl border border-white/30 px-4 py-2.5 hover:bg-white/10">Student login</Link>
        </nav>
      </div>
    </header>
  )
}
