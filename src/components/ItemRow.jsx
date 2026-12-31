import { useState } from 'react'
import NumberField from './NumberField'
import { brl } from '../utils'

export default function ItemRow({ item, onSave, onRemove, onTogglePaid, fallbackName = 'Gasto', requireName = false }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(item.name)
  const [value, setValue] = useState(item.value)

  const start = () => {
    setName(item.name)
    setValue(item.value)
    setEditing(true)
  }

  const save = (e) => {
    e.preventDefault()
    if (!value || (requireName && !name.trim())) return
    onSave({ ...item, name: name.trim(), value })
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
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setEditing(false)} className="rounded-lg px-3 py-1.5 text-sm text-muted hover:bg-line">
              Cancelar
            </button>
            <button className="rounded-lg bg-accent px-4 py-1.5 text-sm font-semibold text-bg">
              Salvar
            </button>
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
        <span className={`min-w-0 truncate ${item.paid ? 'text-muted line-through' : ''}`}>
          {item.name || fallbackName}
        </span>
      </div>
      <span className="flex shrink-0 items-center gap-1">
        <span className={`mr-1 whitespace-nowrap text-sm sm:mr-2 sm:text-base ${item.paid ? 'text-muted' : ''}`}>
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