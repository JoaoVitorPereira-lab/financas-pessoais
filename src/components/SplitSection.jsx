import Bar from './Bar'
import NumberField from './NumberField'
import { SPLIT_LABELS } from '../constants'
import { brl, totals } from '../utils'

export default function SplitSection({ data, update, cards }) {
  const { split, invested, saved, travel } = data
  const { income, fixedTotal, leisureTotal, splitTotal } = totals(data, cards)

  const rows = [
    { key: 'fixos', used: fixedTotal },
    { key: 'lazer', used: leisureTotal },
    { key: 'investimento', used: invested },
    { key: 'reserva', used: saved },
    { key: 'viagem', used: travel },
  ]
  const planned = (key) => (income * split[key]) / 100

  return (
    <section id="divisao" className="scroll-mt-32 space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-bold">Divisão do salário</h2>
        <span className={splitTotal === 100 ? 'text-sm text-muted' : 'text-sm font-semibold text-[#E5484D]'}>
          {splitTotal === 100 ? 'Total 100%' : `Total ${splitTotal}%: precisa fechar 100%`}
        </span>
      </div>

      <div className="space-y-4 rounded-2xl bg-surface p-5">
        {rows.map(({ key, used }) => (
          <div key={key} className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium">{SPLIT_LABELS[key]}</span>
              <NumberField
                value={split[key]} suffix="%" onChange={(v) => update({ split: { ...split, [key]: v } })}
                className="w-20 rounded-lg border border-line px-2 py-1"
              />
            </div>
            <Bar used={used} planned={planned(key)} />
            <p className="text-sm text-muted">{brl(used)} de {brl(planned(key))}</p>
          </div>
        ))}

        <div className="space-y-3 border-t border-line pt-4">
          <label className="block space-y-1">
            <span className="text-sm text-muted">Investido este mês</span>
            <NumberField value={invested} onChange={(v) => update({ invested: v })} prefix="R$" className="rounded-lg border border-line px-3 py-2" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm text-muted">Guardado na reserva</span>
            <NumberField value={saved} onChange={(v) => update({ saved: v })} prefix="R$" className="rounded-lg border border-line px-3 py-2" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm text-muted">Guardado para viagem</span>
            <NumberField value={travel} onChange={(v) => update({ travel: v })} prefix="R$" className="rounded-lg border border-line px-3 py-2" />
          </label>
        </div>
      </div>
    </section>
  )
} 