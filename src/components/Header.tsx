import { Link, useLocation } from 'react-router-dom'
import { FaGithub, FaBook, FaRightLeft, FaScaleBalanced } from 'react-icons/fa6'

export default function Header() {
  const { pathname } = useLocation()

  const navItems = [
    { to: '/conversions/', label: 'Conversions', icon: FaRightLeft },
    { to: '/compare/', label: 'Compare', icon: FaScaleBalanced },
    { to: '/docs/getting-started/', label: 'Docs', icon: FaBook },
  ]

  return (
    <header className="sticky top-0 z-50 bg-surface-dark/80 backdrop-blur-xl border-b border-gray-800/60">
      <div className="site-container h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img
            src={`${import.meta.env.BASE_URL}icons/beaker-red.svg`}
            alt="Transmute logo"
            className="h-8 w-8"
            width={32}
            height={32}
          />
          <span className="hidden sm:inline text-2xl font-bold text-primary">
            Transmute
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = pathname.startsWith(to.startsWith('/docs/') ? '/docs/' : to)
            return (
              <Link
                key={to}
                to={to}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-1.5 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  active
                    ? 'text-[#fb8279] bg-primary/10'
                    : 'text-text-muted hover:text-white hover:bg-surface-light/50'
                }`}
              >
                <Icon className="hidden sm:block h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            )
          })}

          <div className="w-px h-5 bg-gray-700/60 mx-2" />

          <a
            aria-label="Transmute on GitHub"
            href="https://github.com/transmute-app/transmute"
            target="_blank"
            rel="noopener"
            className="flex items-center gap-1.5 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-text-muted hover:text-white hover:bg-surface-light/50 transition-colors"
          >
            <FaGithub className="h-4 w-4" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
        </nav>
      </div>
    </header>
  )
}
