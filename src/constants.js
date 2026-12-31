export const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

// Cores sugeridas ao criar um cartão (dá para escolher qualquer outra também)
export const COLOR_OPTIONS = ['#009EE3', '#FF7A00', '#21C25E', '#8A05BE', '#E5254A', '#F5C518', '#1F2937', '#0E7A53']

export const SUGGESTIONS = [
  { name: 'Mãe', value: 65, category: 'Agiota' },
  { name: 'Cabelo', value: 70, category: 'saude' },
  { name: 'Contas de casa', value: 160, category: 'moradia' },
  { name: 'Dieta', value: 500, category: 'alimentacao' },
  { name: 'Uber', value: 80, category: 'transporte' },
  { name: 'Crédito', value: 30, category: 'assinaturas' },
  { name: 'Paramount+', value: 25, category: 'assinaturas' },
  { name: 'Meli+', value: 10, category: 'assinaturas' },
  { name: 'Youtube', value: 17, category: 'assinaturas' },
  { name: 'Jiu Jitsu', value: 130, category: 'saude' },
]

export const SPLIT_LABELS = {
  fixos: 'Gastos fixos',
  lazer: 'Lazer',
  investimento: 'Investimento',
  reserva: 'Reserva de emergência',
  viagem: 'Viagem',
}

export const DEFAULT = {
  salary: 0,
  vr: 0,
  split: { fixos: 40, lazer: 20, investimento: 30, reserva: 10, viagem: 0 },
  entries: {},
  fixed: [],
  invested: 0,
  saved: 0,
  travel: 0,
}

// Cores de cada categoria na divisão da renda
export const CATEGORY_COLORS = {
  fixos: '#3B82F6',
  lazer: '#F59E0B',
  investimento: '#8B5CF6',
  reserva: '#14B8A6',
  viagem: '#EC4899',
  sobra: 'var(--accent)',
}

// Links usados tanto no menu lateral (SideNav) quanto no rodapé (Footer)
export const NAV_LINKS = [
  { id: 'resumo', label: 'Resumo' },
  { id: 'cartoes', label: 'Cartões' },
  { id: 'divisao', label: 'Orçamento' },
  { id: 'graficos', label: 'Gráficos' },
  { id: 'metas', label: 'Metas' },
]