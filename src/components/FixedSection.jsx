import AddForm from './AddForm'
import ItemRow from './ItemRow'
import { SUGGESTIONS } from '../constants'
import { brl, sum, uid } from '../utils'

export default function FixedSection({ fixed, update }) {
  const total = sum(fixed)
  const paidTotal = sum(fixed.filter((f) => f.paid))
  const pendingTotal = total - paidTotal

  // Só mostra sugestões que ainda não estão na lista
  const missing = SUGGESTIONS.filter((s) => !fixed.some((f) => f.name === s.name))

  const addSuggestion = (s) =>
    update({
      fixed: [...fixed, { id: uid(), category: 'assinaturas', ...s, paid: false }],
    })

  const addAll = () =>
    update({
      fixed: [
        ...fixed,
        ...missing.map((s) => ({ id: uid(), category: 'assinaturas', ...s, paid: false })),
      ],
    })

  return (
    <section id="fixos" className="scroll-mt-32 space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-bold">Assinaturas e fixos</h2>
        <span className="text-sm text-muted">{brl(total * 12)}/ano</span>
      </div>

      <div className="space-y-4 rounded-2xl bg-surface p-4 sm:p-5">
        {missing.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">Toque para adicionar</p>
              {missing.length > 1 && (
                <button onClick={addAll} className="text-sm font-semibold text-accent">
                  Adicionar todos
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {missing.map((s) => (
                <button
                  key={s.name} onClick={() => addSuggestion(s)}
                  className="rounded-full border border-line px-3 py-1 text-sm hover:border-accent"
                >
                  + {s.name} <span className="text-muted">{brl(s.value)}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-line pt-4">
          <p className="mb-2 text-sm text-muted">Outro gasto fixo</p>
          <AddForm
            requireName placeholder="Nome"
            onAdd={(item) => update({ fixed: [...fixed, { ...item, paid: false }] })}
          />
        </div>

        <ul className="divide-y divide-line">
          {fixed.length === 0 && <li className="py-2 text-muted">Nenhum gasto fixo ainda. Toque em uma sugestão acima.</li>}
          {fixed.map((f) => (
            <ItemRow
              key={f.id} item={f} requireName
              onTogglePaid={() =>
                update({ fixed: fixed.map((x) => (x.id === f.id ? { ...x, paid: !x.paid } : x)) })
              }
              onSave={(updated) => update({ fixed: fixed.map((x) => (x.id === f.id ? updated : x)) })}
              onRemove={() => update({ fixed: fixed.filter((x) => x.id !== f.id) })}
            />
          ))}
        </ul>

        {fixed.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-muted">
              Pago: <strong className="text-accent">{brl(paidTotal)}</strong> · Falta:{' '}
              <strong>{brl(pendingTotal)}</strong>
            </span>
            <p className="font-semibold">Total: {brl(total)}/mês</p>
          </div>
        )}
      </div>
    </section>
  )
}