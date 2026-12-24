export default function Bar({ used, planned, color }) {
  const pct = planned > 0 ? (used / planned) * 100 : 0
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-line">
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${Math.min(pct, 100)}%`, background: pct > 100 ? '#E5484D' : color || 'var(--accent)' }}
      />
    </div>
  )
}