export const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

// kind: 'fixo' conta em Gastos fixos, 'lazer' conta em Lazer
export const CARDS = [
  { id: 'mercadopago', name: 'Mercado Pago', color: '#009EE3', kind: 'fixo' },
  { id: 'inter', name: 'Inter', color: '#FF7A00', kind: 'fixo' },
  { id: 'picpay', name: 'PicPay', color: '#21C25E', kind: 'fixo' },
]

export const SUGGESTIONS = [
  { name: 'Crédito', value: 30 },
  { name: 'Cabelo', value: 70 },
  { name: 'Paramount+', value: 25 },
  { name: 'Meli+', value: 10 },
  { name: 'Youtube', value: 17 },
  { name: 'Jiu Jitsu', value: 130 },
  { name: 'Dieta', value: 500 },
  { name: 'Almoço', value: 400 },
  { name: 'Carne', value: 300 },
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
  entries: { mercadopago: [], inter: [], picpay: [] },
  fixed: [],
  invested: 0,
  saved: 0,
  travel: 0,
}