import AddForm from './AddForm'
import ItemRow from './ItemRow'
import { brl, sum } from '../utils'

export default function CardModal({ card, items, monthLabel, onAdd, onEdit, onRemove, onEditCard, onClose }) {
  return (
    <div className="fixed inset-0 z-20 flex items-end bg-black/50 sm:items-center sm:justify-center" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl bg-surface p-5 sm:max-w-md sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 shrink-0 rounded-full" style={{ background: card.color }} />
            <div>
              <h3 className="text-xl font-bold">{card.name}</h3>
              <p className="text-sm text-muted">{monthLabel}</p>
            </div>
          </div>
          <div className="flex gap-1">
            <button onClick={onEditCard} className="rounded-lg px-3 py-1 text-muted hover:bg-line">✎ Cartão</button>
            <button onClick={onClose} className="rounded-lg px-3 py-1 text-muted hover:bg-line">Fechar</button>
          </div>
        </div>

        <AddForm onAdd={onAdd} />

        <ul className="mt-4 divide-y divide-line">
          {items.length === 0 && <li className="py-3 text-muted">Nenhum gasto lançado neste cartão.</li>}
          {items.map((i) => (
            <ItemRow key={i.id} item={i} onSave={onEdit} onRemove={() => onRemove(i.id)} />
          ))}
        </ul>
        <p className="mt-3 text-right font-semibold">Total: {brl(sum(items))}</p>
      </div>
    </div>
  )
}