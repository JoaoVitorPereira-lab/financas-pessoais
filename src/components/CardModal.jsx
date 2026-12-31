import AddForm from './AddForm'
import ItemRow from './ItemRow'
import CardLogo from './CardLogo'
import { brl, sum } from '../utils'

export default function CardModal({ card, items, monthLabel, onAdd, onEdit, onRemove, onEditCard, onClose }) {
  return (
    <div className="fixed inset-0 z-20 flex items-end bg-black/50 sm:items-center sm:justify-center" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl bg-surface p-5 sm:max-w-md sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <CardLogo card={card} size={40} />
            <div className="min-w-0">
              <h3 className="truncate text-lg font-bold sm:text-xl">{card.name}</h3>
              <p className="text-sm text-muted">{monthLabel}</p>
            </div>
          </div>
          <div className="flex shrink-0 gap-1">
            <button onClick={onEditCard} className="rounded-lg px-2.5 py-1 text-sm text-muted hover:bg-line sm:px-3 sm:text-base">✎ Cartão</button>
            <button onClick={onClose} className="rounded-lg px-2.5 py-1 text-sm text-muted hover:bg-line sm:px-3 sm:text-base">Fechar</button>
          </div>
        </div>

        <AddForm onAdd={onAdd} allowInstallments />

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