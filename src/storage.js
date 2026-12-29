// Único arquivo que fala com o "banco". Para usar o Supabase depois,
// troque só o corpo destas funções (e torne-as async).
const KEY = 'financas:v2'
const CARDS_KEY = 'financas:cards'
const THEME = 'financas:theme'

export const loadMonths = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} }
  catch { return {} }
}
export const saveMonths = (months) => localStorage.setItem(KEY, JSON.stringify(months))

export const loadCards = () => {
  try { return JSON.parse(localStorage.getItem(CARDS_KEY)) || [] }
  catch { return [] }
}
export const saveCards = (cards) => localStorage.setItem(CARDS_KEY, JSON.stringify(cards))

export const loadTheme = () =>
  localStorage.getItem(THEME) ||
  (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
export const saveTheme = (t) => localStorage.setItem(THEME, t)