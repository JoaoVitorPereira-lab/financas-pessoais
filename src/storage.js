// Único arquivo que fala com o "banco". Para usar o Supabase depois,
// troque só o corpo destas funções (e torne-as async).
const KEY = 'financas:v2'
const THEME = 'financas:theme'

export const loadMonths = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} }
  catch { return {} }
}
export const saveMonths = (months) => localStorage.setItem(KEY, JSON.stringify(months))

export const loadTheme = () =>
  localStorage.getItem(THEME) ||
  (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
export const saveTheme = (t) => localStorage.setItem(THEME, t)