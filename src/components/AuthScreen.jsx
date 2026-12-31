import { useState } from 'react'
import { supabase } from '../lib/supabase'
import AuthLayout from './AuthLayout'

const field =
  'w-full rounded-lg border border-line bg-surface px-3 py-2 focus:border-accent focus:ring-2 focus:ring-accent'

const translate = (err) => {
  const m = err?.message ?? ''
  if (/invalid login credentials/i.test(m)) return 'E-mail ou senha incorretos.'
  if (/email not confirmed/i.test(m)) return 'Confirme seu e-mail antes de entrar. Procure o link na caixa de entrada e no spam.'
  if (/already registered/i.test(m)) return 'Já existe uma conta com este e-mail. Tente entrar.'
  if (/at least \d+ characters/i.test(m)) return 'A senha é curta demais. Use pelo menos 8 caracteres.'
  if (/rate limit/i.test(m)) return 'Muitas tentativas. Espere alguns minutos e tente de novo.'
  if (/valid email|invalid.*email/i.test(m)) return 'Esse e-mail não parece válido.'
  return `Algo deu errado (${m || 'erro desconhecido'}).`
}

const TITLES = {
  login: ['Entrar', 'Acesse suas finanças'],
  signup: ['Criar conta', 'Leva menos de um minuto'],
  forgot: ['Recuperar senha', 'Enviamos um link para o seu e-mail'],
}

export default function AuthScreen({ auth, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const go = (m) => {
    setMode(m)
    setError('')
    setInfo('')
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    const mail = email.trim()

    if (mode === 'signup' && password.length < 8) {
      setError('Use uma senha com pelo menos 8 caracteres.')
      return
    }

    setBusy(true)
    try {
      if (mode === 'login') {
        const { error } = await auth.signIn(mail, password)
        if (error) setError(translate(error))
      } else if (mode === 'signup') {
        const { data, error } = await auth.signUp(mail, password)
        if (error) {
          setError(translate(error))
        } else if (data.user?.identities?.length === 0) {
          // O Supabase não dá erro para e-mail já cadastrado quando a confirmação está ligada
          setError('Já existe uma conta com este e-mail. Tente entrar.')
        } else if (!data.session) {
          setMode('login')
          setPassword('')
          setInfo('Conta criada! Enviamos um link de confirmação para o seu e-mail. Clique nele e volte aqui para entrar.')
        }
      } else {
        const { data: exists, error: checkError } = await supabase.rpc('email_exists', {
          p_email: mail,
        })
        if (checkError) {
          setError(translate(checkError))
        } else if (!exists) {
          setError('Não encontramos nenhuma conta com este e-mail.')
        } else {
          const { error } = await auth.sendReset(mail)
          if (error) setError(translate(error))
          else setInfo('Enviamos um link para o seu e-mail para criar uma nova senha.')
        }
      }
    } finally {
      setBusy(false)
    }
  }

  const [title, subtitle] = TITLES[mode]

  return (
    <AuthLayout title={title} subtitle={subtitle} theme={theme} onToggleTheme={onToggleTheme}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block space-y-1">
          <span className="text-sm text-muted">E-mail</span>
          <input
            type="email" required autoComplete="email" autoFocus
            value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@email.com" className={field}
          />
        </label>

        {mode !== 'forgot' && (
          <label className="block space-y-1">
            <span className="flex items-center justify-between text-sm text-muted">
              Senha
              <button type="button" onClick={() => setShow(!show)} className="hover:text-ink">
                {show ? 'Ocultar' : 'Mostrar'}
              </button>
            </span>
            <input
              type={show ? 'text' : 'password'} required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'signup' ? 'Mínimo de 8 caracteres' : '••••••••'} className={field}
            />
          </label>
        )}

        {error && <p className="rounded-lg bg-[#E5484D]/10 px-3 py-2 text-sm text-[#E5484D]">{error}</p>}
        {info && <p className="rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent">{info}</p>}

        <button
          disabled={busy}
          className="w-full rounded-lg bg-accent px-4 py-2.5 font-semibold text-bg disabled:opacity-60"
        >
          {busy ? 'Aguarde…' : mode === 'login' ? 'Entrar' : mode === 'signup' ? 'Criar conta' : 'Enviar link'}
        </button>
      </form>

      <div className="space-y-2 text-center text-sm text-muted">
        {mode === 'login' && (
          <>
            <button onClick={() => go('forgot')} className="block w-full hover:text-ink">Esqueci minha senha</button>
            <button onClick={() => go('signup')} className="block w-full hover:text-ink">
              Não tem conta? <span className="font-semibold text-accent">Criar conta</span>
            </button>
          </>
        )}
        {mode !== 'login' && (
          <button onClick={() => go('login')} className="block w-full hover:text-ink">← Voltar para entrar</button>
        )}
      </div>
    </AuthLayout>
  )
}