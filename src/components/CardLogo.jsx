import { textOn } from '../utils'

export default function CardLogo({ card, size = 40 }) {
  const box = { width: size, height: size }

  if (card.logo) {
    const fit = card.logoFit === 'fit'
    return (
      <span
        className="grid shrink-0 place-items-center overflow-hidden rounded-xl"
        style={{ ...box, background: fit ? card.color : 'transparent' }}
      >
        <img
          src={card.logo} alt="" draggable={false}
          className={fit ? 'h-full w-full object-contain p-1.5' : 'h-full w-full object-cover'}
        />
      </span>
    )
  }

  return (
    <span
      className="grid shrink-0 place-items-center rounded-xl bg-black/20 font-extrabold"
      style={{ ...box, color: textOn(card.color) }}
    >
      {(card.name || '?').slice(0, 1).toUpperCase()}
    </span>
  )
}