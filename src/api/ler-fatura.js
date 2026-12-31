export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
}

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.6-flash'

const ALLOWED_CATEGORIES = new Set([
  'outros',
  'alimentacao',
  'moradia',
  'transporte',
  'assinaturas',
  'saude',
  'educacao',
  'lazer',
  'compras',
])

const PROMPT = `
Você é um leitor especialista em faturas de cartão de crédito brasileiras (especialmente Banco Inter e Mercado Pago).
Analise o PDF da fatura anexada e extraia APENAS os lançamentos de compras/despesas reais da fatura atual.

Regras:
- Ignore pagamentos de fatura anterior, créditos/estornos de pagamento total, saldo anterior, encargos zerados, resumo/totais e propaganda.
- Mantenha compras parceladas e compras à vista.
- Para cada lançamento, retorne:
  - "date": data no formato "YYYY-MM-DD" (se não tiver o ano, use o ano da fatura).
  - "name": nome limpo do estabelecimento/descrição (sem códigos internos longos).
  - "value": número decimal positivo em reais (ex: 45.90, usando ponto).
  - "installment": string da parcela se houver (ex: "2/6"), ou "" se for à vista.
  - "category": exatamente UM destes IDs em minúsculo e sem acento: "outros", "alimentacao", "moradia", "transporte", "assinaturas", "saude", "educacao", "lazer", "compras".

Retorne SOMENTE um array JSON válido, sem markdown, sem crases e sem explicações extras.
Exemplo:
[{"date":"2026-12-10","name":"iFood","value":42.9,"installment":"","category":"alimentacao"}]
`.trim()

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY não configurada na Vercel.' })
  }

  try {
    const { pdfBase64, mimeType = 'application/pdf' } = req.body || {}

    if (!pdfBase64 || typeof pdfBase64 !== 'string') {
      return res.status(400).json({ error: 'Arquivo PDF inválido.' })
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                inline_data: {
                  mime_type: mimeType,
                  data: pdfBase64,
                },
              },
              {
                text: PROMPT,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
        },
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      const msg = data?.error?.message || 'Erro ao processar o PDF na API do Gemini.'
      return res.status(response.status).json({ error: msg })
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]'
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim()

    let items
    try {
      items = JSON.parse(cleaned)
    } catch {
      return res.status(502).json({
        error: 'A IA não retornou um JSON válido.',
        raw: cleaned.slice(0, 500),
      })
    }

    if (!Array.isArray(items)) {
      return res.status(502).json({ error: 'Formato inesperado retornado pela IA.' })
    }

    const normalized = items
      .filter((it) => it && typeof it.name === 'string' && Number.isFinite(Number(it.value)))
      .map((it) => {
        const rawCat = String(it.category || 'outros').trim().toLowerCase()
        return {
          date: typeof it.date === 'string' ? it.date : '',
          name: it.name.trim(),
          value: Math.abs(Number(it.value)),
          installment: typeof it.installment === 'string' ? it.installment.trim() : '',
          category: ALLOWED_CATEGORIES.has(rawCat) ? rawCat : 'outros',
        }
      })

    return res.status(200).json({ items: normalized })
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Erro interno ao ler a fatura.',
    })
  }
}