import { MONTHS } from './constants'
import { categoryLabel } from './categories'
import { monthKey, totals } from './utils'

// Escapa aspas e mantém o valor seguro para abrir no Excel em português
const csvCell = (val) => {
  const s = String(val ?? '')
  if (s.includes(';') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

const csvMoney = (num) => (Number(num) || 0).toFixed(2).replace('.', ',')

function downloadCsv(filename, rows) {
  // \uFEFF = BOM UTF-8 para o Excel reconhecer acentos (ç, ã, é...)
  const content = '\uFEFF' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n')
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function buildMonthRows(year, monthIndex, data, cards) {
  const label = `${MONTHS[monthIndex]}/${year}`
  const { income, fixedTotal, leisureTotal, leftover } = totals(data, cards)
  const rows = []

  // Resumo / Renda / Destinos
  rows.push([label, 'Renda', 'Salário', '', '', csvMoney(data.salary), ''])
  rows.push([label, 'Renda', 'VR', '', '', csvMoney(data.vr), ''])
  rows.push([label, 'Destino', 'Investimento', '', '', csvMoney(data.invested), ''])
  rows.push([label, 'Destino', 'Reserva de emergência', '', '', csvMoney(data.saved), ''])
  rows.push([label, 'Destino', 'Viagem', '', '', csvMoney(data.travel), ''])

  // Gastos fixos
  for (const f of data.fixed || []) {
    rows.push([
      label,
      'Fixo',
      f.name || 'Gasto fixo',
      categoryLabel(f.category),
      '',
      csvMoney(f.value),
      f.paid ? 'Sim' : 'Não',
    ])
  }

  // Lançamentos dos cartões
  for (const c of cards || []) {
    const list = data.entries?.[c.id] || []
    for (const item of list) {
      rows.push([
        label,
        `Cartão (${c.kind === 'fixo' ? 'Fixo' : 'Lazer'})`,
        item.name || 'Gasto',
        categoryLabel(item.category),
        c.name,
        csvMoney(item.value),
        '',
      ])
    }
  }

  // Linha de fechamento do mês
  rows.push([label, 'Resumo', 'Renda total', '', '', csvMoney(income), ''])
  rows.push([label, 'Resumo', 'Total Fixos', '', '', csvMoney(fixedTotal), ''])
  rows.push([label, 'Resumo', 'Total Lazer', '', '', csvMoney(leisureTotal), ''])
  rows.push([label, 'Resumo', 'Sobra do mês', '', '', csvMoney(leftover), ''])

  return rows
}

const HEADER = ['Mês', 'Tipo', 'Descrição', 'Categoria', 'Cartão', 'Valor (R$)', 'Pago']

export function exportMonthCsv(cursor, data, cards) {
  const rows = [HEADER, ...buildMonthRows(cursor.y, cursor.m, data, cards)]
  const mm = String(cursor.m + 1).padStart(2, '0')
  downloadCsv(`financas-${cursor.y}-${mm}.csv`, rows)
}

export function exportYearCsv(year, months, cards) {
  const rows = [HEADER]
  let count = 0

  for (let m = 0; m < 12; m += 1) {
    const ym = monthKey(year, m)
    const data = months[ym]
    if (!data) continue
    count += 1
    rows.push(...buildMonthRows(year, m, data, cards))
  }

  if (count === 0) return false
  downloadCsv(`financas-${year}.csv`, rows)
  return true
}