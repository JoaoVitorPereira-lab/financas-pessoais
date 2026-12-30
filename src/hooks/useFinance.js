import { useEffect, useMemo, useRef, useState } from 'react'
import { loadMonths, saveMonthPatch } from '../storage'
import { monthKey } from '../utils'

const emptyMonth = () => ({
  salary: 0,
  vr: 0,
  split: { fixos: 40, lazer: 20, investimento: 30, reserva: 10, viagem: 0 },
  entries: {},
  fixed: [],
  invested: 0,
  saved: 0,
  travel: 0,
})

export default function useFinance() {
  const today = new Date()
  const [months, setMonths] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() })

  const monthsRef = useRef(months)
  monthsRef.current = months

  useEffect(() => {
    let active = true
    setLoading(true)
    loadMonths()
      .then((data) => {
        if (!active) return
        setMonths(data)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        console.error('Erro ao carregar meses:', err)
        setError(err.message || 'Erro ao carregar dados.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const k = monthKey(cursor.y, cursor.m)
  const data = useMemo(() => months[k] ?? emptyMonth(), [months, k])

  // Atualiza só alguns campos do mês atual e salva no Supabase
  const update = (patch) => {
    const current = monthsRef.current[k] ?? emptyMonth()
    const nextMonth = { ...current, ...patch }

    setMonths((ms) => ({ ...ms, [k]: nextMonth }))
    setError(null)

    saveMonthPatch(k, nextMonth, patch).catch((err) => {
      console.error('Erro ao salvar mês:', err)
      setError(err.message || 'Erro ao salvar alterações.')
    })
  }

  // Navega N meses (use -1, 1, -12, 12)
  const go = (delta) =>
    setCursor(({ y, m }) => {
      const n = y * 12 + m + delta
      return { y: Math.floor(n / 12), m: n % 12 }
    })

  return { months, loading, error, cursor, setCursor, data, update, go }
}