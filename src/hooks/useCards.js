import { useEffect, useState } from 'react'
import { loadCards, saveCards } from '../storage'
import { uid } from '../utils'

export default function useCards() {
  const [cards, setCards] = useState(loadCards)

  useEffect(() => saveCards(cards), [cards])

  const addCard = (card) => setCards((cs) => [...cs, { id: uid(), ...card }])
  const editCard = (id, patch) => setCards((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  const removeCard = (id) => setCards((cs) => cs.filter((c) => c.id !== id))

  return { cards, addCard, editCard, removeCard }
}