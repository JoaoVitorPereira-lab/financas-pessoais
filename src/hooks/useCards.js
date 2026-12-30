import { useEffect, useState } from 'react'
import { deleteCard, insertCard, loadCards, updateCard } from '../storage'
import { uid } from '../utils'

export default function useCards() {
  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    loadCards()
      .then((data) => {
        if (!active) return
        setCards(data)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        console.error('Erro ao carregar cartões:', err)
        setError(err.message || 'Erro ao carregar cartões.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const addCard = async (card) => {
    const newCard = { id: uid(), ...card }
    setCards((cs) => [...cs, newCard])
    setError(null)
    try {
      await insertCard(newCard)
    } catch (err) {
      console.error('Erro ao criar cartão:', err)
      setError(err.message || 'Erro ao criar cartão.')
      setCards((cs) => cs.filter((c) => c.id !== newCard.id))
    }
  }

  const editCard = async (id, patch) => {
    setCards((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)))
    setError(null)
    try {
      await updateCard(id, patch)
    } catch (err) {
      console.error('Erro ao editar cartão:', err)
      setError(err.message || 'Erro ao editar cartão.')
    }
  }

  const removeCard = async (id) => {
    setCards((cs) => cs.filter((c) => c.id !== id))
    setError(null)
    try {
      await deleteCard(id)
    } catch (err) {
      console.error('Erro ao remover cartão:', err)
      setError(err.message || 'Erro ao remover cartão.')
    }
  }

  return { cards, loading, error, addCard, editCard, removeCard }
}