import { useState } from 'react'
import NumberField from './NumberField'
import { uid } from '../utils'

export default function AddForm({ onAdd, placeholder = 'Descrição (opcional)', requireName = false, children }) {
  const [name, setName] = useState('')
  const [value, setValue] = useState(0)

  const submit = (e) => {
    e.preventDefault()
    if (!value || (requireName && !name.trim())) return
    onAdd({ id: uid(), name: name.trim(), value })
    setName('')
    setValue(0)
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {children?.(setName)}
      <div className="flex gap-2">
        <input
          value={name} onChange={(e) => setName(e.target.value)} placeholder={placeholder}
          className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2"
        />
        <NumberField value={value} onChange={setValue} prefix="R$" className="w-28 rounded-lg border border-line px-3 py-2" />
        <button className="rounded-lg bg-accent px-4 py-2 font-semibold text-bg">Adicionar</button>
      </div>
    </form>
  )
}