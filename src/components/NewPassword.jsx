import { useState } from 'react'
import AuthLayout from './AuthLayout'

const field =
  'w-full rounded-lg border border-line bg-surface px-3 py-2 focus:border-accent focus:ring-2 focus:ring-accent'

export default function NewPassword({ auth, theme, onToggleTheme }) {
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) return setError('Use uma senha com pelo menos 8 caracteres.')
    if (password !== repeat) return setError('As senhas não são iguais.')

    setBusy(true)
    const { error } = await auth.updatePassword(password)
    setBusy(false)
    if (error) setError(`Não deu certo (${error.message}).`)
    // Se der certo, o app abre sozinho
  }

  return (
    <AuthLayout title="Nova senha" subtitle="Escolha a senha que você vai usar daqui pra frente" theme={theme} onToggleTheme={onToggleTheme}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block space-y-1">
          <span className="text-sm text-muted">Nova senha</span>
          <input
            type="password" required autoFocus autoComplete="new-password"
            value={password} onChange={(e) => setPassword(e.target.value)} className={field}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-muted">Repita a senha</span>
          <input
            type="password" required autoComplete="new-password"
            value={repeat} onChange={(e) => setRepeat(e.target.value)} className={field}
          />
        </label>

        {error && <p className="rounded-lg bg-[#E5484D]/10 px-3 py-2 text-sm text-[#E5484D]">{error}</p>}

        <button disabled={busy} className="w-full rounded-lg bg-accent px-4 py-2.5 font-semibold text-bg disabled:opacity-60">
          {busy ? 'Salvando…' : 'Salvar senha'}
        </button>
        <button type="button" onClick={auth.signOut} className="block w-full text-center text-sm text-muted hover:text-ink">
          Cancelar
        </button>
      </form>
    </AuthLayout>
  )
}