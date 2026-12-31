export default function AuthLayout({ title, subtitle, theme, onToggleTheme, children }) {
  return (
    <div className="page-bg grid min-h-screen place-items-center px-4 py-10">
      <button
        onClick={onToggleTheme}
        className="fixed right-4 top-4 rounded-full border border-line bg-surface px-3 py-2 text-sm"
      >
        {theme === 'dark' ? '☀ Claro' : '☾ Escuro'}
      </button>

      <div className="w-full max-w-sm space-y-6 rounded-3xl border border-line bg-bg p-6 shadow-2xl sm:p-8">
        <div className="space-y-3 text-center">
          <div className="flex flex-col items-center gap-1.5">
            <img
              src="/icon.png"
              alt="Logo do NetUp"
              className="h-16 w-16 rounded-2xl object-contain"
            />
            <span className="text-sm font-extrabold tracking-tight text-accent">NetUp</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
          {subtitle && <p className="text-muted">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  )
}