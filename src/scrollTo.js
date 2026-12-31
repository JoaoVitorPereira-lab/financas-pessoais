export function smoothScrollTo(e, id, duration = 1000) {
  const el = document.getElementById(id)
  if (!el) return
  e.preventDefault()

  const startY = window.scrollY
  const scrollMargin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
  const targetY = Math.max(0, el.getBoundingClientRect().top + startY - scrollMargin)
  const distance = targetY - startY
  if (Math.abs(distance) < 2) return

  const startTime = performance.now()
  // Começa suave, acelera no meio e freia devagar no final
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1)
    window.scrollTo({ top: startY + distance * easeInOut(progress), behavior: 'instant' })
    if (progress < 1) requestAnimationFrame(step)
  }

  requestAnimationFrame(step)
}