import { useState } from 'react'
import NumberField from './NumberField'
import { EXPENSE_CATEGORIES } from '../categories'
import { brl, uid } from '../utils'

export default function AddForm({
  onAdd,
  placeholder = 'Descrição (opcional)',
  requireName = false,
  allowInstallments = false,
  defaultCategory = 'outros',
  children,
}) {
  const [name, setName] = useState('')
  const [value, setValue] = useState(0)
  const [kind, setKind] = useState('expense') // 'expense' | 'credit'
  const [category, setCategory] = useState(defaultCategory)
  const [customCategory, setCustomCategory] = useState('')
  const [installments, setInstallments] = useState(1)

  const isCredit = kind === 'credit'

  const submit = (e) => {
    e.preventDefault()
    if (!value || (requireName && !name.trim())) return
    const finalCategory =
      category === 'outros' ? customCategory.trim() || 'outros' : category
    const signedValue = isCredit ? -Math.abs(value) : Math.abs(value)

    onAdd({
      id: uid(),
      name: name.trim(),
      value: signedValue,
      category: finalCategory,
      ...(!isCredit && allowInstallments && installments > 1 ? { installments } : {}),
    })
    setName('')
    setValue(0)
    setKind('expense')
    setCategory(defaultCategory)
    setCustomCategory('')
    setInstallments(1)
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {children?.(setName)}

      <div className="inline-flex rounded-lg border border-line bg-bg p-0.5 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setKind('expense')}
          className={`rounded-md px-3 py-1.5 transition ${
            !isCredit ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          Gasto
        </button>
        <button
          type="button"
          onClick={() => {
            setKind('credit')
            setInstallments(1)
          }}
          className={`rounded-md px-3 py-1.5 transition ${
            isCredit ? 'bg-accent/15 text-accent shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          + Abatimento / Crédito
        </button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={isCredit ? 'Ex.: Estorno, cashback, devolução...' : placeholder}
          className="min-w-0 w-full rounded-lg border border-line bg-bg px-3 py-2 focus:border-accent focus:outline-none sm:flex-1"
        />
        <div className="flex gap-2">
          <NumberField
            value={value} onChange={setValue} prefix="R$"
            className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 sm:w-28 sm:flex-none"
          />
          <button className="shrink-0 rounded-lg bg-accent px-4 py-2 font-semibold text-bg">
            {isCredit ? 'Abater' : 'Adicionar'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <label className="flex items-center gap-2">
            <span>Categoria:</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-line bg-bg px-2 py-1 text-ink focus:border-accent focus:outline-none"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          {category === 'outros' && (
            <input
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="Nome da categoria (opcional)"
              aria-label="Nome da categoria personalizada"
              className="w-full rounded-lg border border-line bg-bg px-2.5 py-1 text-ink focus:border-accent focus:outline-none sm:w-48"
            />
          )}

          {allowInstallments && !isCredit && (
            <label className="flex items-center gap-2">
              <span>Parcelas:</span>
              <select
                value={installments}
                onChange={(e) => setInstallments(Number(e.target.value))}
                className="rounded-lg border border-line bg-bg px-2 py-1 text-ink focus:border-accent focus:outline-none"
              >
                {Array.from({ length: 24 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}x
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {allowInstallments && !isCredit && installments > 1 && value > 0 && (
          <span>
            {installments}x de <strong className="text-ink">{brl(value / installments)}</strong> (lança nos próximos meses)
          </span>
        )}

        {isCredit && (
          <span className="text-accent">
            Este valor será descontado do total.
          </span>
        )}
      </div>
    </form>
  )
}