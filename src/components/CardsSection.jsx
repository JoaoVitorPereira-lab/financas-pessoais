import { useEffect, useState } from 'react'
import CardModal from './CardModal'
import CardForm from './CardForm'
import CardLogo from './CardLogo'
import ImportPdfButton from './ImportPdfButton'
import { brl, sum, textOn } from '../utils'

// Mantém estornos/abatimentos (valores negativos) sempre no topo da lista
const sortWithCreditsFirst = (list = []) => {
  const credits = list.filter((it) => Number(it.value) < 0)
  const expenses = list.filter((it) => Number(it.value) >= 0)
  return [...credits, ...expenses]
}

export default function CardsSection({
  monthLabel,
  entries,
  update,
  addCardEntries,
  importCardEntries,
  cards,
  addCard,
  editCard,
  removeCard,
}) {
  const [openId, setOpenId] = useState(null)
  const [form, setForm] = useState(null) // null | 'new' | id do cartão em edição
  const [importCardId, setImportCardId] = useState(cards[0]?.id ?? '')
  const [importMsg, setImportMsg] = useState('')

  useEffect(() => {
    if (!cards.some((c) => c.id === importCardId)) {
      setImportCardId(cards[0]?.id ?? '')
    }
  }, [cards, importCardId])

  const card = cards.find((c) => c.id === openId)
  const editing = cards.find((c) => c.id === form)
  const rawItemsOf = (id) => entries[id] ?? []
  const itemsOf = (id) => sortWithCreditsFirst(rawItemsOf(id))
  const setItems = (id, items) => update({ entries: { ...entries, [id]: items } })

  const handleAddEntry = (cardId, item) => {
    if (item.installments && item.installments > 1) {
      addCardEntries(cardId, item)
    } else {
      const nextList =
        Number(item.value) < 0
          ? [item, ...rawItemsOf(cardId)]
          : [...rawItemsOf(cardId), item]
      setItems(cardId, nextList)
    }
  }

  const handleImportPdf = (selectedItems) => {
    if (!importCardId || !selectedItems.length) return
    const targetCard = cards.find((c) => c.id === importCardId)
    importCardEntries(importCardId, selectedItems)
    setImportMsg(
      `${selectedItems.length} ${selectedItems.length === 1 ? 'lançamento importado' : 'lançamentos importados'} em ${targetCard?.name || 'cartão'}.`
    )
    setTimeout(() => setImportMsg(''), 4000)
  }

  const saveForm = (values) => {
    if (form === 'new') addCard(values)
    else editCard(form, values)
    setForm(null)
  }

  return (
    <section id="cartoes" className="scroll-mt-32 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Cartões</h2>

        {cards.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={importCardId}
              onChange={(e) => setImportCardId(e.target.value)}
              aria-label="Cartão para importar fatura"
              className="rounded-lg border border-line bg-surface px-2.5 py-2 text-xs text-ink focus:border-accent focus:outline-none sm:text-sm"
            >
              {cards.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <ImportPdfButton onImport={handleImportPdf} />
          </div>
        )}
      </div>

      {importMsg && (
        <p className="rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent">
          {importMsg}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <button
            key={c.id}
            onClick={() => setOpenId(c.id)}
            className="rounded-2xl p-5 text-left transition active:scale-95"
            style={{ background: c.color, color: textOn(c.color) }}
          >
            <div className="flex items-center gap-3">
              <CardLogo card={c} />
              <p className="font-bold">{c.name}</p>
            </div>
            <p className="mt-6 text-2xl font-extrabold">{brl(sum(rawItemsOf(c.id)))}</p>
            <p className="text-sm opacity-90">{rawItemsOf(c.id).length} lançamentos · toque para adicionar</p>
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
          onEdit={(updated) => setItems(card.id, rawItemsOf(card.id).map((x) => (x.id === updated.id ? updated : x)))}
          onRemove={(id) => setItems(card.id, rawItemsOf(card.id).filter((x) => x.id !== id))}
          onEditCard={() => { setOpenId(null); setForm(card.id) }}
          onClose={() => setOpenId(null)}
        />
      )}

      {form && (
        <CardForm
          key={form}
          card={editing}
          onSave={saveForm}
          onDelete={() => { removeCard(form); setForm(null) }}
          onClose={() => setForm(null)}
        />
      )}
    </section>
  )
}