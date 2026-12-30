import NumberField from './NumberField'
import { CATEGORY_COLORS } from '../constants'
import { brl, totals } from '../utils'

const fmtPct = (value, base) =>
  `${(base > 0 ? (value / base) * 100 : 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

export default function SplitSection({ data, update, cards }) {
  const { income, fixedTotal, leisureTotal, leftover } = totals(data, cards)

  const rows = [
    { key: 'fixos', label: 'Gastos fixos', value: fixedTotal, hint: 'assinaturas e cartões fixos' },
    { key: 'lazer', label: 'Lazer', value: leisureTotal, hint: 'cartões de lazer' },
    { key: 'investimento', label: 'Investimento', value: data.invested, field: 'invested' },
    { key: 'reserva', label: 'Reserva de emergência', value: data.saved, field: 'saved' },
    { key: 'viagem', label: 'Viagem', value: data.travel, field: 'travel' },
  ]
  const spent = rows.reduce((s, r) => s + r.value, 0)
  const base = Math.max(income, spent)
  const segments = [...rows, { key: 'sobra', label: 'Sobra', value: Math.max(leftover, 0) }]

  return (
    <section id="divisao" className="scroll-mt-32 space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-bold">Divisão da renda</h2>
        <span className="text-sm text-muted">{brl(income)}</span>
      </div>

      <div className="space-y-5 rounded-2xl bg-surface p-5">
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-line">
          {segments.map((s) => (
            <div
              key={s.key}
              title={`${s.label}: ${brl(s.value)}`}
              className="h-full transition-all"
              style={{
                width: `${base > 0 ? (s.value / base) * 100 : 0}%`,
                background: CATEGORY_COLORS[s.key],
              }}
            />
          ))}
        </div>

        <ul className="space-y-4">
          {rows.map((r) => (
            <li key={r.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-3 w-3 rounded-full" style={{ background: CATEGORY_COLORS[r.key] }} />
                  {r.label}
                </span>
                <span className="font-bold">{fmtPct(r.value, income)}</span>
              </div>
              {r.field ? (
                <NumberField
                  value={r.value} onChange={(v) => update({ [r.field]: v })} prefix="R$"
                  className="rounded-lg border border-line px-3 py-2"
                />
              ) : (
                <p className="text-sm text-muted">{brl(r.value)} · {r.hint}</p>
              )}
            </li>
          ))}

          <li className="space-y-1.5 border-t border-line pt-4">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-medium">
                <span className="h-3 w-3 rounded-full" style={{ background: CATEGORY_COLORS.sobra }} />
                Sobra
              </span>
              <span className="font-bold">{fmtPct(Math.max(leftover, 0), income)}</span>
            </div>
            <p className={`text-sm ${leftover < 0 ? 'text-[#E5484D]' : 'text-muted'}`}>{brl(leftover)}</p>
          </li>
        </ul>

        {leftover < 0 && (
          <p className="rounded-lg bg-[#E5484D]/10 px-3 py-2 text-sm text-[#E5484D]">
            Seus gastos passam da renda em {brl(-leftover)}.
          </p>
        )}
      </div>
    </section>
  )
}