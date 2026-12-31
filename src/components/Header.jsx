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
      <div className="mx-auto max-w-4xl px-3 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 sm:flex-nowrap sm:gap-3 sm:py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent text-lg font-extrabold text-bg">R$</span>
            <span className="hidden font-extrabold tracking-tight sm:block">Minhas finanças</span>
          </div>

          <div className="order-3 flex w-full items-center justify-between gap-1 sm:order-2 sm:w-auto sm:justify-center">
            <button onClick={() => go(-1)} aria-label="Mês anterior" className="rounded-lg px-3 py-1.5 hover:bg-line sm:py-2">‹</button>
            <span className="text-center font-bold sm:min-w-40">{MONTHS[cursor.m]} de {cursor.y}</span>
            <button onClick={() => go(1)} aria-label="Próximo mês" className="rounded-lg px-3 py-1.5 hover:bg-line sm:py-2">›</button>
          </div>

          <div className="order-2 flex items-center gap-1.5 sm:order-3 sm:gap-2">
            {hasLocalData && (
              <button
                onClick={onImportLocal}
                disabled={importing}
                title="Importar dados deste navegador"
                className="rounded-full border border-accent bg-accent/10 px-2.5 py-1.5 text-xs font-semibold text-accent hover:bg-accent hover:text-bg disabled:opacity-50 sm:px-3 sm:py-2 sm:text-sm"
              >
                {importing ? 'Importando...' : 'Importar'}
              </button>
            )}
            <button
              onClick={onToggleTheme}
              className="rounded-full border border-line bg-surface px-2.5 py-1.5 text-xs sm:px-3 sm:py-2 sm:text-sm"
            >
              {theme === 'dark' ? '☀ Claro' : '☾ Escuro'}
            </button>
            <button
              onClick={onSignOut} title={email}
              className="rounded-full border border-line bg-surface px-2.5 py-1.5 text-xs text-muted hover:text-[#E5484D] sm:px-3 sm:py-2 sm:text-sm"
            >
              Sair
            </button>
          </div>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto pb-2.5 [scrollbar-width:none] sm:pb-3">
          <button onClick={() => go(-12)} className="shrink-0 rounded-lg px-2 py-1 text-sm text-muted hover:bg-line">‹ {cursor.y - 1}</button>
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
          <button onClick={() => go(12)} className="shrink-0 rounded-lg px-2 py-1 text-sm text-muted hover:bg-line">{cursor.y + 1} ›</button>
        </nav>
      </div>
    </header>
  )
}