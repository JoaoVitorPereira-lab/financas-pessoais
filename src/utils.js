import { DEFAULT } from './constants'

export const brl = (v) =>
  (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const uid = () => Math.random().toString(36).slice(2, 9)
export const sum = (a) => a.reduce((s, x) => s + x.value, 0)
export const monthKey = (y, m) => `${y}-${String(m + 1).padStart(2, '0')}`

// Texto preto ou branco, conforme a cor de fundo do cartão
export const textOn = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 160 ? '#111111' : '#FFFFFF'
}

// Mês novo herda salário, VR, divisão e gastos fixos do último mês anterior que existe.
export const inherit = (months, k) => {
  const prev = Object.keys(months).filter((x) => x < k).sort().pop()
  if (!prev) return DEFAULT
  const { salary, vr, split, fixed } = months[prev]
  return { ...DEFAULT, salary, vr: vr ?? 0, split: { ...DEFAULT.split, ...split }, fixed }
}

// Todos os totais de um mês. "cards" é a lista de cartões do usuário.
export const totals = (d, cards) => {
  const income = d.salary + d.vr
  const byKind = (kind) =>
    cards.filter((c) => c.kind === kind).reduce((s, c) => s + sum(d.entries[c.id] ?? []), 0)

  const fixedTotal = sum(d.fixed) + byKind('fixo')
  const leisureTotal = byKind('lazer')
  const splitTotal = Object.values(d.split).reduce((a, b) => a + b, 0)
  const leftover = income - fixedTotal - leisureTotal - d.invested - d.saved - d.travel
  return { income, fixedTotal, leisureTotal, splitTotal, leftover }
}

// Reduz a imagem para caber em 128px e devolve como texto (data URL)
export const fileToLogo = (file, size = 128) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const iw = img.width || size
      const ih = img.height || size
      const cap = file.type === 'image/svg+xml' ? Infinity : 1
      const scale = Math.min(size / iw, size / ih, cap)
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(iw * scale))
      canvas.height = Math.max(1, Math.round(ih * scale))
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Imagem inválida'))
    }
    img.src = url
  })