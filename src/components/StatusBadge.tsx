export function StatusBadge({ status }: { status: string }) {
  const positive = ['approved', 'allocated', 'resolved', 'closed'].includes(status)
  const negative = ['declined', 'cancelled'].includes(status)
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${positive ? 'bg-emerald-100 text-emerald-800' : negative ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
      {status.replaceAll('-', ' ')}
    </span>
  )
}
