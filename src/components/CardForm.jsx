import { useState } from 'react'
import CardLogo from './CardLogo'
import { COLOR_OPTIONS } from '../constants'
import { fileToLogo } from '../utils'

export default function CardForm({ card, onSave, onDelete, onClose }) {
  const [name, setName] = useState(card?.name ?? '')
  const [logoFit, setLogoFit] = useState(card?.logoFit ?? 'fill')
  const [color, setColor] = useState(card?.color ?? COLOR_OPTIONS[0])
  const [kind, setKind] = useState(card?.kind ?? 'fixo')
  const [logo, setLogo] = useState(card?.logo ?? '')
  const [logoError, setLogoError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const pickLogo = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setLogoError('Escolha um arquivo de imagem (PNG, JPG, SVG ou WEBP).')
      return
    }
    try {
      setLogo(await fileToLogo(file))
      setLogoError('')
    } catch {
      setLogoError('Não consegui ler essa imagem. Tente outro arquivo.')
    }
  }

  const submit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    onSave({ name: name.trim(), color, kind, logo, logoFit })
  }

  const kindBtn = (value, label) => (
    <button
      type="button" onClick={() => setKind(value)}
      className={`min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm sm:text-base ${
        kind === value ? 'border-accent bg-accent font-semibold text-bg' : 'border-line text-muted'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="fixed inset-0 z-20 flex items-end bg-black/50 p-0 sm:items-center sm:justify-center sm:p-4" onClick={onClose}>
      <form
        onSubmit={submit} onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full space-y-5 overflow-y-auto rounded-t-2xl bg-surface p-4 sm:max-w-md sm:rounded-2xl sm:p-5"
      >
        <h3 className="text-xl font-bold">{card ? 'Editar cartão' : 'Novo cartão'}</h3>

        <label className="block space-y-1">
          <span className="text-sm text-muted">Nome</span>
          <input
            autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Nubank"
            className="w-full rounded-lg border border-line bg-bg px-3 py-2 focus:border-accent focus:outline-none"
          />
        </label>

        <div className="space-y-2">
          <span className="text-sm text-muted">Logo do banco</span>
          <div className="flex flex-wrap items-center gap-3">
            <CardLogo card={{ name, color, logo, logoFit }} size={48} />
            <label className="cursor-pointer rounded-lg border border-line px-3 py-2 text-sm hover:border-accent">
              {logo ? 'Trocar imagem' : 'Escolher imagem'}
              <input type="file" accept="image/*" onChange={pickLogo} className="hidden" />
            </label>
            {logo && (
              <button type="button" onClick={() => setLogo('')} className="text-sm text-muted hover:text-[#E5484D]">
                Remover
              </button>
            )}
          </div>
          {logoError && <p className="text-sm text-[#E5484D]">{logoError}</p>}
          {logo && (
            <div className="flex gap-2">
              {[['fill', 'Preencher'], ['fit', 'Ajustar']].map(([value, label]) => (
                <button
                  type="button" key={value} onClick={() => setLogoFit(value)}
                  className={`flex-1 rounded-lg border px-3 py-1.5 text-sm ${
                    logoFit === value ? 'border-accent bg-accent font-semibold text-bg' : 'border-line text-muted'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <span className="text-sm text-muted">Cor</span>
          <div className="flex flex-wrap items-center gap-2">
            {COLOR_OPTIONS.map((c) => (
              <button
                type="button" key={c} onClick={() => setColor(c)} aria-label={`Cor ${c}`}
                className={`h-8 w-8 rounded-full border-2 ${color === c ? 'border-ink' : 'border-transparent'}`}
                style={{ background: c }}
              />
            ))}
            <input
              type="color" value={color} onChange={(e) => setColor(e.target.value)}
              aria-label="Escolher outra cor" className="h-8 w-8 cursor-pointer rounded-full"
            />
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-sm text-muted">A fatura conta em</span>
          <div className="flex gap-2">
            {kindBtn('fixo', 'Gastos fixos')}
            {kindBtn('lazer', 'Lazer')}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          {card ? (
            <button
              type="button"
              onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
              className="rounded-lg px-3 py-2 text-sm text-[#E5484D] hover:bg-line sm:text-base"
            >
              {confirmDelete ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          ) : <span />}
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-sm text-muted hover:bg-line sm:text-base">Cancelar</button>
            <button className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg sm:text-base">Salvar</button>
          </div>
        </div>
      </form>
    </div>
  )
}