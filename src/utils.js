import { CARDS, DEFAULT } from './constants'

export const brl = (v) =>
  (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const uid = () => Math.random().toString(36).slice(2, 9)
export const sum = (a) => a.reduce((s, x) => s + x.value, 0)
export const monthKey = (y, m) => `${y}-${String(m + 1).padStart(2, '0')}`

// Mês novo herda salário, divisão e gastos fixos do último mês anterior que existe.
export const inherit = (months, k) => {
  const prev = Object.keys(months).filter((x) => x < k).sort().pop()
  if (!prev) return DEFAULT
  const { salary, vr, split, fixed } = months[prev]
  return { ...DEFAULT, salary, vr: vr ?? 0, split: { ...DEFAULT.split, ...split }, fixed }
}

// Todos os totais calculados de um mês
export const totals = (d) => {
  const income = d.salary + d.vr
  const byKind = (kind) =>
    CARDS.filter((c) => c.kind === kind).reduce((s, c) => s + sum(d.entries[c.id]), 0)

  const fixedTotal = sum(d.fixed) + byKind('fixo')
  const leisureTotal = byKind('lazer')
  const splitTotal = Object.values(d.split).reduce((a, b) => a + b, 0)
  const leftover = income - fixedTotal - leisureTotal - d.invested - d.saved - d.travel
  return { income, fixedTotal, leisureTotal, splitTotal, leftover }
}