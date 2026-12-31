import { useState } from 'react'
import NumberField from './NumberField'
import { EXPENSE_CATEGORIES, categoryLabel, isPresetCategory } from '../categories'
import { brl } from '../utils'

export default function ItemRow({ item, onSave, onRemove, onTogglePaid, fallbackName = 'Gasto', requireName = false }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(item.name)
  const [value, setValue] = useState(Math.abs(Number(item.value) || 0))
  const [kind, setKind] = useState(Number(item.value) < 0 ? 'credit' : 'expense')
  const [category, setCategory] = useState('outros')
  const [customCategory, setCustomCategory] = useState('')

  const isNegative = Number(item.value) < 0

  const start = () => {
    const current = item.category || 'outros'
    const preset = isPresetCategory(current)
    setName(item.name)
    setValue(Math.abs(Number(item.value) || 0))
    setKind(Number(item.value) < 0 ? 'credit' : 'expense')
    setCategory(preset ? current : 'outros')
    setCustomCategory(preset ? '' : current)
    setEditing(true)
  }

  const save = (e) => {
    e.preventDefault()
    if (!value || (requireName && !name.trim())) return
    const finalCategory =
      category === 'outros' ? customCategory.trim() || 'outros' : category
    const signedValue = kind === 'credit' ? -Math.abs(value) : Math.abs(value)
    onSave({ ...item, name: name.trim(), value: signedValue, category: finalCategory })
    setEditing(false)
  }

  if (editing) {
    return (
      <li className="py-2">
        <form
          onSubmit={save}
          onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
          className="space-y-2"
        >
          <div className="inline-flex rounded-lg border border-line bg-bg p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setKind('expense')}
              className={`rounded-md px-2.5 py-1 transition ${
                kind === 'expense' ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              Gasto
            </button>
            <button
              type="button"
              onClick={() => setKind('credit')}
              className={`rounded-md px-2.5 py-1 transition ${
                kind === 'credit' ? 'bg-accent/15 text-accent shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              + Abatimento
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              autoFocus value={name} onChange={(e) => setName(e.target.value)}
              placeholder={fallbackName} aria-label="Nome"
              className="min-w-0 w-full rounded-lg border border-line bg-bg px-3 py-2 focus:border-accent focus:outline-none sm:flex-1"
            />
            <NumberField
              value={value} onChange={setValue} prefix="R$" aria-label="Valor"
              className="w-full rounded-lg border border-line px-3 py-2 sm:w-32 sm:shrink-0"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Categoria"
                className="rounded-lg border border-line bg-bg px-2.5 py-1.5 text-sm text-ink focus:border-accent focus:outline-none"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>

              {category === 'outros' && (
                <input
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Nome da categoria"
                  aria-label="Nome da categoria personalizada"
                  className="w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-sm text-ink focus:border-accent focus:outline-none sm:w-44"
                />
              )}
            </div>

            <div className="ml-auto flex gap-2">
              <button type="button" onClick={() => setEditing(false)} className="rounded-lg px-3 py-1.5 text-sm text-muted hover:bg-line">
                Cancelar
              </button>
              <button className="rounded-lg bg-accent px-4 py-1.5 text-sm font-semibold text-bg">
                Salvar
              </button>
            </div>
          </div>
        </form>
      </li>
    )
  }

  return (
    <li className="flex items-center justify-between gap-2 py-2">
      <div className="flex min-w-0 items-center gap-2.5">
        {onTogglePaid && (
          <input
            type="checkbox"
            checked={Boolean(item.paid)}
            onChange={onTogglePaid}
            aria-label={`Marcar ${item.name || fallbackName} como pago`}
            className="h-4 w-4 shrink-0 cursor-pointer accent-[#0E7A53]"
          />
        )}
        <div className="min-w-0">
          <span className={`block truncate ${item.paid ? 'text-muted line-through' : ''}`}>
            {item.name || fallbackName}
          </span>
          <div className="flex flex-wrap items-center gap-1">
            {isNegative && (
              <span className="inline-block rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-semibold text-accent">
                Abatimento
              </span>
            )}
            {item.category && item.category !== 'outros' && (
              <span className="inline-block rounded-full bg-bg px-2 py-0.5 text-[11px] text-muted">
                {categoryLabel(item.category)}
              </span>
            )}
          </div>
        </div>
      </div>
      <span className="flex shrink-0 items-center gap-1">
        <span
          className={`mr-1 whitespace-nowrap text-sm sm:mr-2 sm:text-base ${
            item.paid ? 'text-muted' : isNegative ? 'font-semibold text-accent' : ''
          }`}
        >
          {brl(item.value)}
        </span>
        <button
          onClick={start} aria-label={`Editar ${item.name || fallbackName}`}
          className="rounded px-1.5 py-1 text-muted hover:text-accent"
        >✎</button>
        <button
          onClick={onRemove} aria-label={`Remover ${item.name || fallbackName}`}
          className="rounded px-1.5 py-1 text-muted hover:text-[#E5484D]"
        >✕</button>
      </span>
    </li>
  )
}