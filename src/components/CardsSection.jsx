import { useState } from 'react'
import CardModal from './CardModal'
import CardForm from './CardForm'
import CardLogo from './CardLogo'
import { brl, sum, textOn } from '../utils'

export default function CardsSection({ monthLabel, entries, update, addCardEntries, cards, addCard, editCard, removeCard }) {
  const [openId, setOpenId] = useState(null)
  const [form, setForm] = useState(null) // null | 'new' | id do cartão em edição

  const card = cards.find((c) => c.id === openId)
  const editing = cards.find((c) => c.id === form)
  const itemsOf = (id) => entries[id] ?? []
  const setItems = (id, items) => update({ entries: { ...entries, [id]: items } })

  const handleAddEntry = (cardId, item) => {
    if (item.installments && item.installments > 1) {
      addCardEntries(cardId, item)
    } else {
      setItems(cardId, [...itemsOf(cardId), item])
    }
  }

  const saveForm = (values) => {
    if (form === 'new') addCard(values)
    else editCard(form, values)
    setForm(null)
  }

  return (
    <section id="cartoes" className="scroll-mt-32 space-y-3">
      <h2 className="text-lg font-bold">Cartões</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <button
            key={c.id} onClick={() => setOpenId(c.id)}
            className="rounded-2xl p-5 text-left transition active:scale-95"
            style={{ background: c.color, color: textOn(c.color) }}
          >
            <div className="flex items-center gap-3">
              <CardLogo card={c} />
              <p className="font-bold">{c.name}</p>
            </div>
            <p className="mt-6 text-2xl font-extrabold">{brl(sum(itemsOf(c.id)))}</p>
            <p className="text-sm opacity-90">{itemsOf(c.id).length} lançamentos · toque para adicionar</p>
          </button>
        ))}
        <button
          onClick={() => setForm('new')}
          className="grid min-h-36 place-items-center rounded-2xl border-2 border-dashed border-line text-muted hover:border-accent hover:text-accent"
        >
          + Adicionar cartão
        </button>
      </div>

      {card && (
        <CardModal
          card={card}
          items={itemsOf(card.id)}
          monthLabel={monthLabel}
          onAdd={(item) => handleAddEntry(card.id, item)}
          onEdit={(updated) => setItems(card.id, itemsOf(card.id).map((x) => (x.id === updated.id ? updated : x)))}
          onRemove={(id) => setItems(card.id, itemsOf(card.id).filter((x) => x.id !== id))}
          onEditCard={() => { setOpenId(null); setForm(card.id) }}
          onClose={() => setOpenId(null)}
        />
      )}

      {form && (
        <CardForm
          key={form} card={editing}
          onSave={saveForm}
          onDelete={() => { removeCard(form); setForm(null) }}
          onClose={() => setForm(null)}
        />
      )}
    </section>
  )
}