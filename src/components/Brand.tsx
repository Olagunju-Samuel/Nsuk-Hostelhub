import Link from 'next/link'
import Image from 'next/image'

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3 font-semibold tracking-tight text-white">
      <Image
        src="/nsu-logo.png"
        alt="Nasarawa State University crest"
        width={40}
        height={40}
        className="size-10 shrink-0 rounded-xl bg-white object-contain p-0.5"
      />
      {!compact && (
        <span className="leading-tight">
          <span className="block text-[15px]">Nsuk HostelHub</span>
          <span className="block text-[11px] font-medium text-emerald-100">Student Affairs Division</span>
        </span>
      )}
    </Link>
  )
}
