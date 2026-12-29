import Bar from './Bar'
import { brl, totals } from '../utils'

export default function SideSummary({ data, cards, cursor }) {
  const { income, fixedTotal, leisureTotal, leftover } = totals(data, cards)

  const now = new Date()
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate()
  const isCurrent = cursor.y === now.getFullYear() && cursor.m === now.getMonth()
  const isPast = cursor.y * 12 + cursor.m < now.getFullYear() * 12 + now.getMonth()
  const daysLeft = isCurrent ? daysInMonth - now.getDate() + 1 : isPast ? 0 : daysInMonth
  const perDay = daysLeft > 0 ? Math.max(leftover, 0) / daysLeft : 0
  const spent = fixedTotal + leisureTotal

  return (
    <aside className="sticky top-32 hidden w-56 shrink-0 self-start xl:block">
      <div className="space-y-4 rounded-2xl border border-line bg-bg/80 p-4 backdrop-blur">
        <div>
          <p className="text-sm text-muted">Sobra no mês</p>
          <p className={`text-2xl font-extrabold ${leftover < 0 ? 'text-[#E5484D]' : 'text-accent'}`}>
            {brl(leftover)}
          </p>
        </div>

        <div className="space-y-2">
          <Bar used={spent} planned={income} />
          <p className="text-xs text-muted">{brl(spent)} gastos de {brl(income)}</p>
        </div>

        <div className="space-y-1 border-t border-line pt-3 text-sm">
          <p className="text-muted">
            {isPast ? 'Mês encerrado' : `${daysLeft} ${daysLeft === 1 ? 'dia' : 'dias'} até o fim do mês`}
          </p>
          {daysLeft > 0 && (
            <p>
              <span className="font-bold">{brl(perDay)}</span>{' '}
              <span className="text-muted">por dia ainda cabem</span>
            </p>
          )}
        </div>
      </div>
    </aside>
  )
}