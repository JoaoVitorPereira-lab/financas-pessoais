import { MONTHS } from '../constants'
import { monthKey } from '../utils'

export default function Header({
  cursor,
  setCursor,
  go,
  months,
  theme,
  onToggleTheme,
  email,
  onSignOut,
  hasLocalData,
  importing,
  onImportLocal,
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-page/90 backdrop-blur">
      <div className="mx-auto max-w-4xl px-4">
        <div className="flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-lg font-extrabold text-bg">R$</span>
            <span className="hidden font-extrabold tracking-tight sm:block">Minhas finanças</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => go(-1)} aria-label="Mês anterior" className="rounded-lg px-3 py-2 hover:bg-line">‹</button>
            <span className="min-w-40 text-center font-bold">{MONTHS[cursor.m]} de {cursor.y}</span>
            <button onClick={() => go(1)} aria-label="Próximo mês" className="rounded-lg px-3 py-2 hover:bg-line">›</button>
          </div>
          <div className="flex items-center gap-2">
            {hasLocalData && (
              <button
                onClick={onImportLocal}
                disabled={importing}
                title="Importar dados deste navegador"
                className="rounded-full border border-accent bg-accent/10 px-3 py-2 text-sm font-semibold text-accent hover:bg-accent hover:text-bg disabled:opacity-50"
              >
                {importing ? 'Importando...' : 'Importar'}
              </button>
            )}
            <button onClick={onToggleTheme} className="rounded-full border border-line bg-surface px-3 py-2 text-sm">
              {theme === 'dark' ? '☀ Claro' : '☾ Escuro'}
            </button>
            <button
              onClick={onSignOut} title={email}
              className="rounded-full border border-line bg-surface px-3 py-2 text-sm text-muted hover:text-[#E5484D]"
            >
              Sair
            </button>
          </div>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto pb-3 [scrollbar-width:none]">
          <button onClick={() => go(-12)} className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-line">‹ {cursor.y - 1}</button>
          {MONTHS.map((name, i) => {
            const active = i === cursor.m
            const hasData = Boolean(months[monthKey(cursor.y, i)])
            return (
              <button
                key={name} onClick={() => setCursor({ ...cursor, m: i })}
                className={`relative shrink-0 rounded-full px-3 py-1 text-sm ${active ? 'bg-accent font-semibold text-bg' : 'text-muted hover:bg-line'}`}
              >
                {name.slice(0, 3)}
                {hasData && !active && <span className="absolute right-1 top-0.5 h-1.5 w-1.5 rounded-full bg-accent" />}
              </button>
            )
          })}
          <button onClick={() => go(12)} className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-line">{cursor.y + 1} ›</button>
        </nav>
      </div>
    </header>
  )
}