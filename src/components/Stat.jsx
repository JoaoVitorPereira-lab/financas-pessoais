import { brl } from '../utils'

export default function Stat({ label, value, hint }) {
  return (
    <div className="rounded-xl border border-line p-3">
      <p className="text-sm text-muted">{label}</p>
      <p className="text-lg font-bold">{brl(value)}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}