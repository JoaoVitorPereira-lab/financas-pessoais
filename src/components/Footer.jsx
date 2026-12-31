import { FaGithub, FaWhatsapp, FaEnvelope, FaLinkedin } from 'react-icons/fa'
import { NAV_LINKS } from '../constants'
import { smoothScrollTo } from '../scrollTo'

// Edite aqui: nome e redes sociais (os links do menu vêm de constants.js)
const NAME = 'João Vitor'
const SOCIALS = [
  { label: 'GitHub', icon: FaGithub, href: 'https://github.com/JoaoVitorPereira-lab' },
  { label: 'WhatsApp', icon: FaWhatsapp, href: 'https://wa.me/5511978538764' },
  { label: 'E-mail', icon: FaEnvelope, href: 'mailto:joaovitor.ps1711@gmail.com' },
  { label: 'LinkedIn', icon: FaLinkedin, href: 'https://www.linkedin.com/in/joaovitorsouza8' },
]

const external = (href) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})

export default function Footer() {
  return (
    <div className="mt-16 bg-gradient-to-r from-[#12362a] to-[#0d2a38]">
      <footer
        className="bg-[#111916] px-4 pb-8 pt-20 text-center text-white"
        style={{ clipPath: 'polygon(0 12%, 30% 0, 100% 12%, 100% 100%, 0 100%)' }}
      >
        <p className="text-lg font-bold text-[#3DD598]">{NAME}</p>

        <nav className="mt-5 flex flex-wrap justify-center gap-x-8 gap-y-2 font-bold">
          {NAV_LINKS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => smoothScrollTo(e, id, 1000)}
              className="hover:text-[#3DD598]"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="mt-6 flex justify-center gap-6 text-xl">
          {SOCIALS.map(({ label, icon: Icon, href }) => (
            <a key={label} href={href} aria-label={label} {...external(href)} className="hover:text-[#3DD598]">
              <Icon />
            </a>
          ))}
        </div>

        <p className="mt-6 text-sm">© {new Date().getFullYear()} {NAME}.</p>
      </footer>
    </div>
  )
}