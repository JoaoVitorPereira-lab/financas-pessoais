import { useEffect, useState } from 'react'
import { NAV_LINKS } from '../constants'
import { smoothScrollTo } from '../scrollTo'

export default function SideNav() {
  const [active, setActive] = useState('resumo')

  // Destaca a seção que está na tela
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const top = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (top) setActive(top.target.id)
      },
      { rootMargin: '-140px 0px -55% 0px' }
    )
    NAV_LINKS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])

  return (
    <aside className="sticky top-32 hidden w-40 shrink-0 self-start xl:block">
      <nav className="space-y-1 rounded-2xl border border-line bg-bg/80 p-2 backdrop-blur">
        <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-muted">Ir para</p>
        {NAV_LINKS.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={(e) => {
              setActive(id)
              smoothScrollTo(e, id, 1000)
            }}
            className={`block rounded-xl px-3 py-2 text-sm ${
              active === id ? 'bg-accent font-semibold text-bg' : 'text-muted hover:bg-line hover:text-ink'
            }`}
          >
            {label}
          </a>
        ))}
      </nav>
    </aside>
  )
}