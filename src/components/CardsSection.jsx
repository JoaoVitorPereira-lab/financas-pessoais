import { useState } from 'react'
import CardModal from './CardModal'
import { CARDS } from '../constants'
import { brl, sum } from '../utils'

export default function CardsSection({ monthLabel, entries, update }) {
  const [openId, setOpenId] = useState(null)
  const card = CARDS.find((c) => c.id === openId)

  const setItems = (id, items) => update({ entries: { ...entries, [id]: items } })

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">Cartões</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {CARDS.map((c) => (
          <button
            key={c.id} onClick={() => setOpenId(c.id)}
            className="rounded-2xl p-5 text-left text-white transition active:scale-95"
            style={{ background: c.color }}
          >
            <p className="font-bold">{c.name}</p>
            <p className="mt-6 text-2xl font-extrabold">{brl(sum(entries[c.id]))}</p>
            <p className="text-sm opacity-90">{entries[c.id].length} lançamentos · toque para adicionar</p>
          </button>
        ))}
      </div>

      {card && (
        <CardModal
          card={card}
          items={entries[card.id]}
          monthLabel={monthLabel}
          onAdd={(item) => setItems(card.id, [...entries[card.id], item])}
          onEdit={(updated) => setItems(card.id, entries[card.id].map((x) => (x.id === updated.id ? updated : x)))}
          onRemove={(id) => setItems(card.id, entries[card.id].filter((x) => x.id !== id))}
          onClose={() => setOpenId(null)}
        />
      )}
    </section>
  )
}