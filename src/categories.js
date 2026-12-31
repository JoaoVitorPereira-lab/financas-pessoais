export const EXPENSE_CATEGORIES = [
  { id: 'outros', label: 'Outros' },
  { id: 'alimentacao', label: 'Alimentação' },
  { id: 'moradia', label: 'Moradia' },
  { id: 'transporte', label: 'Transporte' },
  { id: 'assinaturas', label: 'Assinaturas' },
  { id: 'saude', label: 'Saúde' },
  { id: 'educacao', label: 'Educação' },
  { id: 'lazer', label: 'Lazer' },
  { id: 'compras', label: 'Compras' },
]

export const isPresetCategory = (id) =>
  EXPENSE_CATEGORIES.some((c) => c.id === id)

export const categoryLabel = (id) => {
  if (!id || id === 'outros') return 'Outros'
  const found = EXPENSE_CATEGORIES.find((c) => c.id === id)
  return found ? found.label : id
}