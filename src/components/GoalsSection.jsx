import { useState } from 'react'
import NumberField from './NumberField'
import { brl } from '../utils'

const LINK_OPTIONS = [
  { value: 'travel', label: 'Somar Viagem do ano' },
  { value: 'saved', label: 'Somar Reserva do ano' },
  { value: 'invested', label: 'Somar Investido do ano' },
  { value: 'none', label: 'Só valor manual' },
]

function sumYearField(months, year, field) {
  if (!field || field === 'none') return 0
  const prefix = `${year}-`
  let total = 0
  for (const [ym, m] of Object.entries(months || {})) {
    if (ym.startsWith(prefix)) total += Number(m?.[field]) || 0
  }
  return total
}

function GoalForm({ goal, defaultYear, onSave, onDelete, onClose }) {
  const [name, setName] = useState(goal?.name ?? '')
  const [target, setTarget] = useState(goal?.target ?? 0)
  const [savedManual, setSavedManual] = useState(goal?.savedManual ?? 0)
  const [linkField, setLinkField] = useState(goal?.linkField ?? 'travel')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const goalYear = goal?.year ?? defaultYear

  const submit = (e) => {
    e.preventDefault()
    if (!name.trim() || !target) return
    onSave({
      name: name.trim(),
      target: Number(target) || 0,
      savedManual: Number(savedManual) || 0,
      linkField,
      year: goalYear,
    })
  }

  return (
    <div
      className="fixed inset-0 z-20 flex items-end bg-black/50 p-0 sm:items-center sm:justify-center sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full space-y-4 overflow-y-auto rounded-t-2xl bg-surface p-4 sm:max-w-md sm:rounded-2xl sm:p-5"
      >
        <h3 className="text-xl font-bold">
          {goal ? `Editar meta (${goalYear})` : `Nova meta (${goalYear})`}
        </h3>

        <label className="block space-y-1">
          <span className="text-sm text-muted">Nome da meta</span>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Viagem, Reserva..."
            className="w-full rounded-lg border border-line bg-bg px-3 py-2 focus:border-accent focus:outline-none"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm text-muted">Valor objetivo</span>
          <NumberField
            value={target}
            onChange={setTarget}
            prefix="R$"
            className="w-full rounded-lg border border-line px-3 py-2"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm text-muted">Origem do progresso</span>
          <select
            value={linkField}
            onChange={(e) => setLinkField(e.target.value)}
            className="w-full rounded-lg border border-line bg-bg px-3 py-2 focus:border-accent focus:outline-none"
          >
            {LINK_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm text-muted">
            {linkField === 'none' ? 'Valor já guardado' : 'Saldo inicial (opcional, soma com o ano)'}
          </span>
          <NumberField
            value={savedManual}
            onChange={setSavedManual}
            prefix="R$"
            className="w-full rounded-lg border border-line px-3 py-2"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          {goal ? (
            <button
              type="button"
              onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
              className="rounded-lg px-3 py-2 text-sm text-[#E5484D] hover:bg-line sm:text-base"
            >
              {confirmDelete ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          ) : (
            <span />
          )}
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-2 text-sm text-muted hover:bg-line sm:text-base"
            >
              Cancelar
            </button>
            <button className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg sm:text-base">
              Salvar
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

export default function GoalsSection({ goals, months, year, addGoal, editGoal, removeGoal }) {
  const [form, setForm] = useState(null) // null | 'new' | id da meta
  const yearGoals = goals.filter((g) => Number(g.year) === Number(year))
  const editing = goals.find((g) => g.id === form)

  const saveForm = (values) => {
    if (form === 'new') addGoal(values)
    else editGoal(form, values)
    setForm(null)
  }

  return (
    <section id="metas" className="scroll-mt-32 space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">Metas</h2>
        <span className="text-sm text-muted">Ano de {year}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {yearGoals.map((g) => {
          const autoTotal = sumYearField(months, year, g.linkField)
          const current = (Number(g.savedManual) || 0) + autoTotal
          const target = Number(g.target) || 0
          const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0
          const missing = Math.max(0, target - current)
          const done = target > 0 && current >= target
          const linkLabel = LINK_OPTIONS.find((o) => o.value === g.linkField)?.label

          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setForm(g.id)}
              className="w-full min-w-0 space-y-3 rounded-2xl bg-surface p-4 text-left transition hover:ring-1 hover:ring-accent sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold">{g.name}</p>
                  <p className="text-xs text-muted">{linkLabel}</p>
                </div>
                <span className="shrink-0 text-sm font-bold text-accent">
                  {pct.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
                </span>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-accent transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1 text-sm">
                <span>
                  <strong>{brl(current)}</strong>{' '}
                  <span className="text-muted">de {brl(target)}</span>
                </span>
                <span className={`text-xs ${done ? 'font-semibold text-accent' : 'text-muted'}`}>
                  {done ? 'Meta atingida!' : `Falta ${brl(missing)}`}
                </span>
              </div>
            </button>
          )
        })}

        <button
          type="button"
          onClick={() => setForm('new')}
          className="grid min-h-28 w-full place-items-center rounded-2xl border-2 border-dashed border-line px-4 text-center text-sm text-muted hover:border-accent hover:text-accent"
        >
          + Adicionar meta para {year}
        </button>
      </div>

      {form && (
        <GoalForm
          key={form}
          goal={editing}
          defaultYear={year}
          onSave={saveForm}
          onDelete={() => {
            removeGoal(form)
            setForm(null)
          }}
          onClose={() => setForm(null)}
        />
      )}
    </section>
  )
}