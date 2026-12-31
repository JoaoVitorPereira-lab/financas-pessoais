import NumberField from './NumberField'
import Stat from './Stat'
import { brl, totals } from '../utils'

export default function Summary({ monthName, data, update, cards }) {
  const { income, fixedTotal, leisureTotal, leftover } = totals(data, cards)
  const leisureCardsCount = cards.filter((c) => c.kind === 'lazer').length

  return (
    <section id="resumo" className="scroll-mt-32 rounded-2xl bg-surface p-4 sm:p-6">
      <div>
        <p className="text-muted">Sobra em {monthName.toLowerCase()}</p>
        <p className={`text-4xl font-extrabold tracking-tight sm:text-5xl ${leftover < 0 ? 'text-[#E5484D]' : 'text-accent'}`}>
          {brl(leftover)}
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <label className="space-y-1">
          <span className="text-sm text-muted">Salário</span>
          <NumberField
            value={data.salary} onChange={(v) => update({ salary: v })} prefix="R$"
            className="rounded-lg border border-line px-3 py-2 text-lg font-semibold"
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm text-muted">VR</span>
          <NumberField
            value={data.vr} onChange={(v) => update({ vr: v })} prefix="R$"
            className="rounded-lg border border-line px-3 py-2 text-lg font-semibold"
          />
        </label>
        <div className="space-y-1">
          <span className="text-sm text-muted">Renda mensal</span>
          <p className="rounded-lg bg-bg px-3 py-2 text-lg font-bold">{brl(income)}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        <Stat label="Fixos" value={fixedTotal} hint="assinaturas + cartões" />
        <Stat
          label="Lazer"
          value={leisureTotal}
          hint={leisureCardsCount === 1 ? 'no cartão de lazer' : `nos ${leisureCardsCount} cartões`}
        />
        <Stat label="Investido" value={data.invested} />
        <Stat label="Reserva" value={data.saved} />
        <Stat label="Viagem" value={data.travel} />
      </div>
    </section>
  )
}