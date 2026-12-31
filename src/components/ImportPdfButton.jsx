import { useRef, useState } from 'react'

const brl = (v) =>
  Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      const base64 = result.includes(',') ? result.split(',')[1] : result
      resolve(base64)
    }
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo PDF.'))
    reader.readAsDataURL(file)
  })
}

export default function ImportPdfButton({ onImport, label = 'Importar fatura (PDF)' }) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [fileName, setFileName] = useState('')
  const [items, setItems] = useState([])

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Selecione um arquivo .pdf válido.')
      return
    }

    if (file.size > 7 * 1024 * 1024) {
      setError('O PDF precisa ter no máximo 7 MB.')
      return
    }

    setError('')
    setBusy(true)
    setFileName(file.name)

    try {
      const pdfBase64 = await fileToBase64(file)
      const res = await fetch('/api/ler-fatura', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdfBase64, mimeType: 'application/pdf' }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || 'Falha ao ler a fatura.')
      }

      const list = (data.items || []).map((it, idx) => ({
        ...it,
        _id: `${idx}-${it.name}-${it.value}`,
        selected: true,
      }))

      setItems(list)
      setOpen(true)
    } catch (err) {
      setError(err?.message || 'Erro ao enviar o PDF.')
    } finally {
      setBusy(false)
    }
  }

  const toggleItem = (id) => {
    setItems((prev) =>
      prev.map((it) => (it._id === id ? { ...it, selected: !it.selected } : it))
    )
  }

  const toggleAll = () => {
    const allSelected = items.every((it) => it.selected)
    setItems((prev) => prev.map((it) => ({ ...it, selected: !allSelected })))
  }

  const selectedItems = items.filter((it) => it.selected)
  const selectedTotal = selectedItems.reduce((sum, it) => sum + Number(it.value || 0), 0)

  const confirmImport = async () => {
    if (!selectedItems.length) return
    const clean = selectedItems.map(({ _id, selected, ...rest }) => rest)
    if (onImport) await onImport(clean)
    setOpen(false)
    setItems([])
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleFile}
        className="hidden"
      />

      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="rounded-lg border border-accent/40 bg-accent/10 px-3 py-2 text-sm font-semibold text-accent hover:bg-accent/20 disabled:opacity-60"
      >
        {busy ? 'Lendo fatura…' : `📄 ${label}`}
      </button>

      {error && (
        <p className="rounded-lg bg-[#E5484D]/10 px-3 py-2 text-xs text-[#E5484D]">
          {error}
        </p>
      )}

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-line bg-bg shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div>
                <h2 className="text-base font-bold">Prévia da fatura</h2>
                <p className="text-xs text-muted">{fileName} • {items.length} lançamentos encontrados</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-line"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-line px-4 py-2 text-xs text-muted">
              <button type="button" onClick={toggleAll} className="font-semibold text-accent hover:underline">
                {items.every((it) => it.selected) ? 'Desmarcar todos' : 'Marcar todos'}
              </button>
              <span>
                Selecionados: <strong className="text-ink">{selectedItems.length}</strong> • Total:{' '}
                <strong className="text-accent">{brl(selectedTotal)}</strong>
              </span>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              {items.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted">
                  Nenhum lançamento de compra encontrado nesse PDF.
                </p>
              ) : (
                items.map((it) => (
                  <label
                    key={it._id}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm ${
                      it.selected ? 'border-accent/40 bg-surface' : 'border-line opacity-60'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <input
                        type="checkbox"
                        checked={it.selected}
                        onChange={() => toggleItem(it._id)}
                        className="h-4 w-4 accent-[#34D399]"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{it.name}</p>
                        <p className="text-xs text-muted">
                          {it.date || 'Sem data'} • {it.category}
                          {it.installment ? ` • Parcela ${it.installment}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-bold">{brl(it.value)}</span>
                  </label>
                ))
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-line px-4 py-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-line bg-surface px-4 py-2 text-sm text-muted hover:text-ink"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!selectedItems.length}
                onClick={confirmImport}
                className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg disabled:opacity-50"
              >
                Importar {selectedItems.length} {selectedItems.length === 1 ? 'item' : 'itens'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}