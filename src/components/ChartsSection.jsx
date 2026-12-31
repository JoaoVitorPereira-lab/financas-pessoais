import { CATEGORY_COLORS, MONTHS } from '../constants'
import { brl, monthKey, totals } from '../utils'

const emptyMonth = () => ({
  salary: 0,
  vr: 0,
  split: { fixos: 40, lazer: 20, investimento: 30, reserva: 10, viagem: 0 },
  entries: {},
  fixed: [],
  invested: 0,
  saved: 0,
  travel: 0,
})

function DonutChart({ segments, income }) {
  const size = 168
  const stroke = 26
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const total = segments.reduce((s, x) => s + x.value, 0)

  let offset = 0

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--line)"
            strokeWidth={stroke}
          />
          {total > 0 &&
            segments.map((seg) => {
              if (seg.value <= 0) return null
              const dash = (seg.value / total) * circumference
              const currentOffset = offset
              offset += dash
              return (
                <circle
                  key={seg.key}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-currentOffset}
                />
              )
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-muted">Renda</span>
          <span className="text-sm font-bold">{brl(income)}</span>
        </div>
      </div>

      <ul className="w-full min-w-0 space-y-2 text-sm">
        {segments.map((seg) => {
          const pct = total > 0 ? (seg.value / total) * 100 : 0
          return (
            <li key={seg.key} className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: seg.color }}
                />
                <span>{seg.label}</span>
              </span>
              <span className="shrink-0 whitespace-nowrap text-muted">
                {brl(seg.value)}{' '}
                <strong className="text-ink">
                  {pct.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
                </strong>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function LeftoverBarChart({ months, cards, year, activeMonth, onSelectMonth }) {
  const series = MONTHS.map((name, i) => {
    const key = monthKey(year, i)
    const raw = months[key]
    const hasData = Boolean(raw)
    const { leftover } = totals(raw ?? emptyMonth(), cards)
    return { index: i, label: name.slice(0, 3), name, leftover, hasData }
  })

  const filled = series.filter((d) => d.hasData)
  const totalYear = filled.reduce((s, d) => s + d.leftover, 0)
  const avgMonth = filled.length > 0 ? totalYear / filled.length : 0
  const bestMonth = filled.length > 0
    ? filled.reduce((best, d) => (d.leftover > best.leftover ? d : best), filled[0])
    : null
  const positiveCount = filled.filter((d) => d.leftover >= 0).length

  const maxAbs = Math.max(
    1,
    ...series.map((d) => (d.hasData ? Math.abs(d.leftover) : 0))
  )

  return (
    <div className="flex flex-1 flex-col justify-between gap-4">
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-bg p-3">
          <p className="text-[11px] text-muted">Sobra no ano</p>
          <p className={`text-sm font-bold sm:text-base ${totalYear < 0 ? 'text-[#E5484D]' : 'text-accent'}`}>
            {brl(totalYear)}
          </p>
        </div>
        <div className="rounded-xl bg-bg p-3">
          <p className="text-[11px] text-muted">Média mensal</p>
          <p className={`text-sm font-bold sm:text-base ${avgMonth < 0 ? 'text-[#E5484D]' : 'text-ink'}`}>
            {brl(avgMonth)}
          </p>
        </div>
        <div className="rounded-xl bg-bg p-3">
          <p className="text-[11px] text-muted">Melhor mês</p>
          <p className="truncate text-sm font-bold sm:text-base">
            {bestMonth ? `${bestMonth.label} · ${brl(bestMonth.leftover)}` : '—'}
          </p>
        </div>
        <div className="rounded-xl bg-bg p-3">
          <p className="text-[11px] text-muted">Meses no verde</p>
          <p className="text-sm font-bold sm:text-base">
            {filled.length > 0 ? `${positiveCount} de ${filled.length}` : '—'}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-12 items-end gap-1 sm:gap-1.5">
          {series.map((d) => {
            const isActive = d.index === activeMonth
            const isNegative = d.leftover < 0
            const heightPct = d.hasData
              ? Math.max(8, Math.round((Math.abs(d.leftover) / maxAbs) * 100))
              : 0

            return (
              <button
                key={d.label}
                type="button"
                onClick={() => onSelectMonth(d.index)}
                title={`${d.name}: ${d.hasData ? brl(d.leftover) : 'sem dados'}`}
                className="group flex min-w-0 flex-col items-center gap-1.5"
              >
                <div className="flex h-36 w-full items-end justify-center rounded-md bg-bg px-0.5 pt-2 sm:rounded-lg">
                  {d.hasData ? (
                    <div
                      className={`w-full max-w-6 rounded-t-md transition-all ${
                        isNegative ? 'bg-[#E5484D]' : 'bg-accent'
                      } ${isActive ? 'opacity-100' : 'opacity-65 group-hover:opacity-100'}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  ) : (
                    <div className="h-1 w-full max-w-6 rounded-full bg-line" />
                  )}
                </div>
                <span
                  className={`text-[10px] sm:text-xs ${
                    isActive ? 'font-bold text-accent' : 'text-muted'
                  }`}
                >
                  {d.label}
                </span>
              </button>
            )
          })}
        </div>

        <p className="text-xs text-muted">
          Toque em um mês para abrir. Barras em verde mostram sobra positiva; em vermelho, mês no negativo.
        </p>
      </div>
    </div>
  )
}

export default function ChartsSection({ data, cards, months, cursor, setCursor }) {
  const { income, fixedTotal, leisureTotal, leftover } = totals(data, cards)

  const segments = [
    { key: 'fixos', label: 'Fixos', value: fixedTotal, color: CATEGORY_COLORS.fixos },
    { key: 'lazer', label: 'Lazer', value: leisureTotal, color: CATEGORY_COLORS.lazer },
    { key: 'investimento', label: 'Investimento', value: data.invested, color: CATEGORY_COLORS.investimento },
    { key: 'reserva', label: 'Reserva', value: data.saved, color: CATEGORY_COLORS.reserva },
    { key: 'viagem', label: 'Viagem', value: data.travel, color: CATEGORY_COLORS.viagem },
    { key: 'sobra', label: 'Sobra', value: Math.max(leftover, 0), color: CATEGORY_COLORS.sobra },
  ]

  return (
    <section id="graficos" className="scroll-mt-32 space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-bold">Gráficos</h2>
        <span className="text-sm text-muted">
          {MONTHS[cursor.m]} · {cursor.y}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-4 rounded-2xl bg-surface p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-muted">
            Divisão de {MONTHS[cursor.m].toLowerCase()}
          </h3>
          {income > 0 || segments.some((s) => s.value > 0) ? (
            <DonutChart segments={segments} income={income} />
          ) : (
            <p className="py-10 text-center text-sm text-muted">
              Informe renda ou gastos para ver o gráfico.
            </p>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-4 rounded-2xl bg-surface p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-muted">
            Evolução da sobra em {cursor.y}
          </h3>
          <LeftoverBarChart
            months={months}
            cards={cards}
            year={cursor.y}
            activeMonth={cursor.m}
            onSelectMonth={(m) => setCursor({ ...cursor, m })}
          />
        </div>
      </div>
    </section>
  )
}