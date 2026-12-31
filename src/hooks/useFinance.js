import { useEffect, useMemo, useRef, useState } from 'react'
import { loadMonths, saveMonthPatch } from '../storage'
import { monthKey, uid } from '../utils'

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

  // Lança compra parcelada nos próximos N meses a partir do mês aberto
  const addCardEntries = (cardId, item) => {
    const count = Math.max(1, Number(item.installments) || 1)
    const totalCents = Math.round((Number(item.value) || 0) * 100)
    const baseCents = Math.floor(totalCents / count)
    const remainder = totalCents - baseCents * count
    const baseName = item.name?.trim() || 'Compra'

    const startTotal = cursor.y * 12 + cursor.m
    const nextMonths = { ...monthsRef.current }
    const patches = []

    for (let i = 0; i < count; i += 1) {
      const n = startTotal + i
      const ym = monthKey(Math.floor(n / 12), n % 12)
      const current = nextMonths[ym] ?? emptyMonth()
      const existingList = current.entries?.[cardId] ?? []
      const cents = baseCents + (i === 0 ? remainder : 0)

      const entry = {
        id: uid(),
        name: count > 1 ? `${baseName} (${i + 1}/${count})` : baseName,
        value: cents / 100,
        category: item.category || 'outros',
      }

      const nextMonth = {
        ...current,
        entries: {
          ...current.entries,
          [cardId]: [...existingList, entry],
        },
      }

      nextMonths[ym] = nextMonth
      patches.push({ ym, nextMonth })
    }

    monthsRef.current = nextMonths
    setMonths(nextMonths)
    setError(null)

    Promise.all(
      patches.map(({ ym, nextMonth }) =>
        saveMonthPatch(ym, nextMonth, { entries: nextMonth.entries })
      )
    ).catch((err) => {
      console.error('Erro ao salvar parcelas:', err)
      setError(err.message || 'Erro ao salvar parcelas.')
    })
  }

  // Importa vários lançamentos de uma fatura PDF de uma vez no mês aberto
  const importCardEntries = (cardId, items) => {
    if (!cardId || !Array.isArray(items) || !items.length) return
    const current = monthsRef.current[k] ?? emptyMonth()
    const existingList = current.entries?.[cardId] ?? []

    const newEntries = items.map((it) => {
      const baseName = (it.name || 'Compra').trim()
      const label = it.installment ? `${baseName} (${it.installment})` : baseName
      return {
        id: uid(),
        name: label,
        value: Number(it.value) || 0,
        category: it.category || 'outros',
      }
    })

    const nextEntries = {
      ...current.entries,
      [cardId]: [...existingList, ...newEntries],
    }

    const nextMonth = { ...current, entries: nextEntries }
    const nextMonths = { ...monthsRef.current, [k]: nextMonth }
    monthsRef.current = nextMonths
    setMonths(nextMonths)
    setError(null)

    saveMonthPatch(k, nextMonth, { entries: nextEntries }).catch((err) => {
      console.error('Erro ao importar fatura:', err)
      setError(err.message || 'Erro ao salvar lançamentos importados.')
    })
  }

  // Navega N meses (use -1, 1, -12, 12)
  const go = (delta) =>
    setCursor(({ y, m }) => {
      const n = y * 12 + m + delta
      return { y: Math.floor(n / 12), m: n % 12 }
    })

  return {
    months,
    loading,
    error,
    cursor,
    setCursor,
    data,
    update,
    addCardEntries,
    importCardEntries,
    go,
  }
}