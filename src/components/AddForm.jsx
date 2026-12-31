import { useState } from 'react'
import NumberField from './NumberField'
import { brl, uid } from '../utils'

export default function AddForm({
  onAdd,
  placeholder = 'Descrição (opcional)',
  requireName = false,
  allowInstallments = false,
  children,
}) {
  const [name, setName] = useState('')
  const [value, setValue] = useState(0)
  const [installments, setInstallments] = useState(1)

  const submit = (e) => {
    e.preventDefault()
    if (!value || (requireName && !name.trim())) return
    onAdd({
      id: uid(),
      name: name.trim(),
      value,
      ...(allowInstallments && installments > 1 ? { installments } : {}),
    })
    setName('')
    setValue(0)
    setInstallments(1)
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {children?.(setName)}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={name} onChange={(e) => setName(e.target.value)} placeholder={placeholder}
          className="min-w-0 w-full rounded-lg border border-line bg-bg px-3 py-2 focus:border-accent focus:outline-none sm:flex-1"
        />
        <div className="flex gap-2">
          <NumberField
            value={value} onChange={setValue} prefix="R$"
            className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 sm:w-28 sm:flex-none"
          />
          <button className="shrink-0 rounded-lg bg-accent px-4 py-2 font-semibold text-bg">
            Adicionar
          </button>
        </div>
      </div>

      {allowInstallments && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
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
          {installments > 1 && value > 0 && (
            <span>
              {installments}x de <strong className="text-ink">{brl(value / installments)}</strong> (lança nos próximos meses)
            </span>
          )}
        </div>
      )}
    </form>
  )
}