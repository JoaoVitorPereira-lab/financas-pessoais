import { useEffect, useMemo, useState } from 'react'
import { loadMonths, saveMonths } from '../storage'
import { inherit, monthKey } from '../utils'

export default function useFinance() {
  const today = new Date()
  const [months, setMonths] = useState(loadMonths)
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() })

  const k = monthKey(cursor.y, cursor.m)
  const data = useMemo(() => months[k] ?? inherit(months, k), [months, k])

  useEffect(() => saveMonths(months), [months])

  // Atualiza só alguns campos do mês atual
  const update = (patch) =>
    setMonths((ms) => ({ ...ms, [k]: { ...(ms[k] ?? inherit(ms, k)), ...patch } }))

  // Navega N meses (use -1, 1, -12, 12)
  const go = (delta) =>
    setCursor(({ y, m }) => {
      const n = y * 12 + m + delta
      return { y: Math.floor(n / 12), m: n % 12 }
    })

  return { months, cursor, setCursor, data, update, go }
}