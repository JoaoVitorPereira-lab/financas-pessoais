import { configured } from './lib/supabase'
import useAuth from './hooks/useAuth'
import useTheme from './hooks/useTheme'
import AuthScreen from './components/AuthScreen'
import NewPassword from './components/NewPassword'
import Dashboard from './Dashboard'

export default function App() {
  const { theme, toggle } = useTheme()
  const auth = useAuth()

  if (!configured) {
    return (
      <div className="page-bg grid min-h-screen place-items-center px-4">
        <div className="max-w-md space-y-2 rounded-2xl border border-line bg-bg p-6">
          <h1 className="text-xl font-bold">Faltam as chaves do Supabase</h1>
          <p className="text-muted">
            Confira se o arquivo <code>.env.local</code> está na raiz do projeto com
            <code> VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>, e reinicie o <code>npm run dev</code>.
          </p>
        </div>
      </div>
    )
  }

  if (auth.loading) {
    return <div className="page-bg grid min-h-screen place-items-center text-muted">Carregando…</div>
  }

  // Quem chega pelo link "esqueci a senha" já tem sessão, por isso essa checagem vem primeiro
  if (auth.recovery) return <NewPassword auth={auth} theme={theme} onToggleTheme={toggle} />

  if (!auth.session) return <AuthScreen auth={auth} theme={theme} onToggleTheme={toggle} />

  return (
    <Dashboard
      theme={theme} onToggleTheme={toggle}
      email={auth.session.user.email} onSignOut={auth.signOut}
    />
  )
}