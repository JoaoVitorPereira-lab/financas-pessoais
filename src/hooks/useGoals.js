import { useEffect, useState } from 'react'
import { deleteGoal, insertGoal, loadGoals, updateGoal } from '../storage'
import { uid } from '../utils'

export default function useGoals() {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    loadGoals()
      .then((data) => {
        if (!active) return
        setGoals(data)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        console.error('Erro ao carregar metas:', err)
        setError(err.message || 'Erro ao carregar metas.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const addGoal = async (goal) => {
    const newGoal = { id: uid(), ...goal }
    setGoals((gs) => [...gs, newGoal])
    setError(null)
    try {
      await insertGoal(newGoal)
    } catch (err) {
      console.error('Erro ao criar meta:', err)
      setError(err.message || 'Erro ao criar meta.')
      setGoals((gs) => gs.filter((g) => g.id !== newGoal.id))
    }
  }

  const editGoal = async (id, patch) => {
    setGoals((gs) => gs.map((g) => (g.id === id ? { ...g, ...patch } : g)))
    setError(null)
    try {
      await updateGoal(id, patch)
    } catch (err) {
      console.error('Erro ao editar meta:', err)
      setError(err.message || 'Erro ao editar meta.')
    }
  }

  const removeGoal = async (id) => {
    setGoals((gs) => gs.filter((g) => g.id !== id))
    setError(null)
    try {
      await deleteGoal(id)
    } catch (err) {
      console.error('Erro ao remover meta:', err)
      setError(err.message || 'Erro ao remover meta.')
    }
  }

  return { goals, loading, error, addGoal, editGoal, removeGoal }
}