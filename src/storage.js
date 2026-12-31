import { supabase } from './lib/supabase'

const THEME = 'financas:theme'

// Pega o id do usuário logado (necessário para upserts com user_id)
async function getUserId() {
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) throw error || new Error('Usuário não autenticado')
  return data.user.id
}

// --- Tema (continua no navegador) ---
export const loadTheme = () =>
  localStorage.getItem(THEME) ||
  (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
export const saveTheme = (t) => localStorage.setItem(THEME, t)

// --- Cartões ---
export async function loadCards() {
  const { data, error } = await supabase
    .from('cards')
    .select('id, name, color, kind, logo, logo_fit')
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data || []).map(({ logo_fit, ...rest }) => ({
    ...rest,
    logo: rest.logo || '',
    logoFit: logo_fit || 'fill',
  }))
}

export async function insertCard(card) {
  const user_id = await getUserId()
  const { error } = await supabase.from('cards').insert({
    id: card.id,
    user_id,
    name: card.name,
    color: card.color,
    kind: card.kind,
    logo: card.logo || null,
    logo_fit: card.logoFit || 'fill',
  })
  if (error) throw error
}

export async function updateCard(id, patch) {
  const row = {}
  if ('name' in patch) row.name = patch.name
  if ('color' in patch) row.color = patch.color
  if ('kind' in patch) row.kind = patch.kind
  if ('logo' in patch) row.logo = patch.logo || null
  if ('logoFit' in patch) row.logo_fit = patch.logoFit || 'fill'

  const { error } = await supabase.from('cards').update(row).eq('id', id)
  if (error) throw error
}

export async function deleteCard(id) {
  const { error } = await supabase.from('cards').delete().eq('id', id)
  if (error) throw error
}

// --- Metas ---
export async function loadGoals() {
  const { data, error } = await supabase
    .from('goals')
    .select('id, name, target, saved_manual, link_field, year')
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data || []).map((g) => ({
    id: g.id,
    name: g.name,
    target: Number(g.target) || 0,
    savedManual: Number(g.saved_manual) || 0,
    linkField: g.link_field || 'none',
    year: Number(g.year) || new Date().getFullYear(),
  }))
}

export async function insertGoal(goal) {
  const user_id = await getUserId()
  const { error } = await supabase.from('goals').insert({
    id: goal.id,
    user_id,
    name: goal.name,
    target: Number(goal.target) || 0,
    saved_manual: Number(goal.savedManual) || 0,
    link_field: goal.linkField || 'none',
    year: Number(goal.year) || new Date().getFullYear(),
  })
  if (error) throw error
}

export async function updateGoal(id, patch) {
  const row = {}
  if ('name' in patch) row.name = patch.name
  if ('target' in patch) row.target = Number(patch.target) || 0
  if ('savedManual' in patch) row.saved_manual = Number(patch.savedManual) || 0
  if ('linkField' in patch) row.link_field = patch.linkField || 'none'
  if ('year' in patch) row.year = Number(patch.year) || new Date().getFullYear()

  const { error } = await supabase.from('goals').update(row).eq('id', id)
  if (error) throw error
}

export async function deleteGoal(id) {
  const { error } = await supabase.from('goals').delete().eq('id', id)
  if (error) throw error
}

// --- Meses, fixos e lançamentos ---
export async function loadMonths() {
  const [monthsRes, fixedRes, entriesRes] = await Promise.all([
    supabase
      .from('months')
      .select('ym, salary, vr, split, invested, saved, travel'),
    supabase
      .from('fixed_items')
      .select('id, ym, name, value, paid, category')
      .order('created_at', { ascending: true }),
    supabase
      .from('entries')
      .select('id, ym, card_id, name, value, category')
      .order('created_at', { ascending: true }),
  ])

  if (monthsRes.error) throw monthsRes.error
  if (fixedRes.error) throw fixedRes.error
  if (entriesRes.error) throw entriesRes.error

  const result = {}
  const ensure = (ym) => {
    if (!result[ym]) {
      result[ym] = {
        salary: 0,
        vr: 0,
        split: { fixos: 40, lazer: 20, investimento: 30, reserva: 10, viagem: 0 },
        entries: {},
        fixed: [],
        invested: 0,
        saved: 0,
        travel: 0,
      }
    }
    return result[ym]
  }

  for (const row of monthsRes.data || []) {
    const m = ensure(row.ym)
    m.salary = Number(row.salary) || 0
    m.vr = Number(row.vr) || 0
    m.split = row.split || m.split
    m.invested = Number(row.invested) || 0
    m.saved = Number(row.saved) || 0
    m.travel = Number(row.travel) || 0
  }

  for (const item of fixedRes.data || []) {
    const m = ensure(item.ym)
    m.fixed.push({
      id: item.id,
      name: item.name,
      value: Number(item.value) || 0,
      paid: Boolean(item.paid),
      category: item.category || 'outros',
    })
  }

  for (const entry of entriesRes.data || []) {
    const m = ensure(entry.ym)
    if (!m.entries[entry.card_id]) m.entries[entry.card_id] = []
    m.entries[entry.card_id].push({
      id: entry.id,
      name: entry.name,
      value: Number(entry.value) || 0,
      category: entry.category || 'outros',
    })
  }

  return result
}

// Salva só o que mudou no mês (evita apagar/inserir listas sem necessidade)
export async function saveMonthPatch(ym, fullMonth, patch = {}) {
  const user_id = await getUserId()

  const touchesMonth = ['salary', 'vr', 'split', 'invested', 'saved', 'travel'].some(
    (key) => key in patch
  )
  const touchesFixed = 'fixed' in patch
  const touchesEntries = 'entries' in patch

  // Sempre garante que a linha do mês existe em `months`
  if (touchesMonth || (!touchesFixed && !touchesEntries)) {
    const { error } = await supabase.from('months').upsert(
      {
        user_id,
        ym,
        salary: Number(fullMonth.salary) || 0,
        vr: Number(fullMonth.vr) || 0,
        split: fullMonth.split,
        invested: Number(fullMonth.invested) || 0,
        saved: Number(fullMonth.saved) || 0,
        travel: Number(fullMonth.travel) || 0,
      },
      { onConflict: 'user_id,ym' }
    )
    if (error) throw error
  }

  if (touchesFixed) {
    const { error: delErr } = await supabase
      .from('fixed_items')
      .delete()
      .eq('user_id', user_id)
      .eq('ym', ym)
    if (delErr) throw delErr

    const rows = (fullMonth.fixed || []).map((item) => ({
      id: item.id,
      user_id,
      ym,
      name: item.name,
      value: Number(item.value) || 0,
      paid: Boolean(item.paid),
      category: item.category || 'outros',
    }))
    if (rows.length > 0) {
      const { error: insErr } = await supabase.from('fixed_items').insert(rows)
      if (insErr) throw insErr
    }
  }

  if (touchesEntries) {
    const { error: delErr } = await supabase
      .from('entries')
      .delete()
      .eq('user_id', user_id)
      .eq('ym', ym)
    if (delErr) throw delErr

    const rows = []
    for (const [cardId, list] of Object.entries(fullMonth.entries || {})) {
      for (const item of list || []) {
        rows.push({
          id: item.id,
          user_id,
          ym,
          card_id: cardId,
          name: item.name,
          value: Number(item.value) || 0,
          category: item.category || 'outros',
        })
      }
    }
    if (rows.length > 0) {
      const { error: insErr } = await supabase.from('entries').insert(rows)
      if (insErr) throw insErr
    }
  }
}

// --- Importação do localStorage (Fase 4) ---
const LOCAL_MONTHS_KEY = 'financas:v2'
const LOCAL_CARDS_KEY = 'financas:cards'

function summarizeData(cards, months) {
  const monthEntries = Object.values(months || {})
  let fixedCount = 0
  let fixedTotal = 0
  let entriesCount = 0
  let entriesTotal = 0

  for (const m of monthEntries) {
    for (const item of m.fixed || []) {
      fixedCount += 1
      fixedTotal += Number(item.value) || 0
    }
    for (const list of Object.values(m.entries || {})) {
      for (const item of list || []) {
        entriesCount += 1
        entriesTotal += Number(item.value) || 0
      }
    }
  }

  return {
    cards: (cards || []).length,
    months: monthEntries.length,
    fixedCount,
    fixedTotal,
    entriesCount,
    entriesTotal,
  }
}

export function readLocalBackup() {
  let months = {}
  let cards = []

  try {
    months = JSON.parse(localStorage.getItem(LOCAL_MONTHS_KEY)) || {}
  } catch {
    months = {}
  }

  try {
    cards = JSON.parse(localStorage.getItem(LOCAL_CARDS_KEY)) || []
  } catch {
    cards = []
  }

  const hasData = Object.keys(months).length > 0 || cards.length > 0
  return {
    hasData,
    cards,
    months,
    summary: summarizeData(cards, months),
  }
}

export async function importLocalData() {
  const user_id = await getUserId()
  const { cards, months, summary: localSummary } = readLocalBackup()

  if (cards.length > 0) {
    const cardRows = cards.map((c) => ({
      id: c.id,
      user_id,
      name: c.name,
      color: c.color,
      kind: c.kind,
      logo: c.logo || null,
      logo_fit: c.logoFit || 'fill',
    }))
    const { error } = await supabase
      .from('cards')
      .upsert(cardRows, { onConflict: 'id' })
    if (error) throw error
  }

  const cardIds = new Set(cards.map((c) => c.id))
  const monthRows = []
  const fixedRows = []
  const entryRows = []

  for (const [ym, m] of Object.entries(months)) {
    monthRows.push({
      user_id,
      ym,
      salary: Number(m.salary) || 0,
      vr: Number(m.vr) || 0,
      split: m.split || { fixos: 40, lazer: 20, investimento: 30, reserva: 10, viagem: 0 },
      invested: Number(m.invested) || 0,
      saved: Number(m.saved) || 0,
      travel: Number(m.travel) || 0,
    })

    for (const item of m.fixed || []) {
      fixedRows.push({
        id: item.id,
        user_id,
        ym,
        name: item.name,
        value: Number(item.value) || 0,
        paid: Boolean(item.paid),
        category: item.category || 'outros',
      })
    }

    for (const [cardId, list] of Object.entries(m.entries || {})) {
      if (!cardIds.has(cardId)) continue
      for (const item of list || []) {
        entryRows.push({
          id: item.id,
          user_id,
          ym,
          card_id: cardId,
          name: item.name,
          value: Number(item.value) || 0,
          category: item.category || 'outros',
        })
      }
    }
  }

  if (monthRows.length > 0) {
    const { error } = await supabase
      .from('months')
      .upsert(monthRows, { onConflict: 'user_id,ym' })
    if (error) throw error
  }

  if (fixedRows.length > 0) {
    const { error } = await supabase
      .from('fixed_items')
      .upsert(fixedRows, { onConflict: 'id' })
    if (error) throw error
  }

  if (entryRows.length > 0) {
    const { error } = await supabase
      .from('entries')
      .upsert(entryRows, { onConflict: 'id' })
    if (error) throw error
  }

  const [remoteCards, remoteMonths] = await Promise.all([loadCards(), loadMonths()])
  const remoteSummary = summarizeData(remoteCards, remoteMonths)

  return { local: localSummary, remote: remoteSummary }
}