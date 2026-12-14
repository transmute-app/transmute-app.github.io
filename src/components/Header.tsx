import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FaBook, FaChartSimple, FaCloud, FaLock, FaChevronDown, FaCode, FaDocker, FaFilm, FaGithub, FaMicrochip, FaLayerGroup, FaRightLeft, FaScaleBalanced, FaShareNodes } from 'react-icons/fa6'
import guides from '../content/guides/metadata.json'

const guideIcons: Record<string, typeof FaBook> = {
  api: FaCode,
  n8n: FaShareNodes,
  batch: FaLayerGroup,
  docker: FaDocker,
  gpu: FaFilm,
  intel: FaMicrochip,
  benchmarks: FaChartSimple,
  cloudconvert: FaCloud,
  authentik: FaLock,
}

function navStyle(active: boolean) {
  return `flex items-center gap-1 md:gap-1.5 px-1 min-[350px]:px-1.5 min-[390px]:px-2 lg:px-3 py-3 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400 ${
    active ? 'text-[#fb8279] bg-primary/10' : 'text-text-muted hover:text-white hover:bg-surface-light/50'
  }`
}

function GuidesDropdown({ pathname }: { pathname: string }) {
  const dropdown = useRef<HTMLDetailsElement>(null)
  const active = guides.some(guide => guide.path === pathname)

  useEffect(() => {
    const details = dropdown.current!
    function closeOutside(event: Event) {
      if (details.open && event.target instanceof Node && !details.contains(event.target)) {
        details.open = false
      }
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [])

  return (
    <details
      ref={dropdown}
      className="group sm:relative"
      onKeyDown={event => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          event.currentTarget.open = false
          event.currentTarget.querySelector('summary')?.focus()
        }
      }}
    >
      <summary className={`${navStyle(active)} list-none cursor-pointer select-none group-open:text-[#fb8279] group-open:bg-primary/10 [&::-webkit-details-marker]:hidden`}>
        Guides
        <FaChevronDown aria-hidden="true" className="h-2.5 w-2.5 group-open:rotate-180 motion-safe:transition-transform" />
      </summary>
      <ul className="absolute top-full right-4 sm:right-0 mt-2 sm:mt-4 w-64 max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-xl border border-white/10 bg-surface p-1.5 shadow-2xl shadow-black/40">
        {guides.map(guide => {
          const Icon = guideIcons[guide.article] ?? FaBook
          const current = guide.path === pathname
          return (
            <li key={guide.path}>
              <Link
                to={guide.path}
                aria-current={current ? 'page' : undefined}
                onClick={() => { if (dropdown.current) dropdown.current.open = false }}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  current ? 'bg-primary/10 text-[#fb8279]' : 'text-slate-200 hover:bg-surface-light hover:text-white'
                }`}
              >
                <Icon aria-hidden="true" className="w-4 h-4 text-[#fb8279]" />
                {guide.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </details>
  )
}

export default function Header() {
  const { pathname } = useLocation()

  return (
    <header className="sticky top-0 z-50 bg-surface-dark/80 backdrop-blur-xl border-b border-gray-800/60">
      <div className="site-container max-[349px]:px-2 h-16 flex items-center justify-between">
        <Link to="/" className="flex shrink-0 items-center gap-2">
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

        <nav aria-label="Main" className="flex items-center min-[420px]:gap-1">
          <Link to="/conversions/" className={navStyle(pathname.startsWith('/conversions/'))} aria-current={pathname === '/conversions/' ? 'page' : undefined}>
            <FaRightLeft className="hidden md:block h-3.5 w-3.5" aria-hidden="true" />
            Conversions
          </Link>
          <Link to="/compare/" className={navStyle(pathname.startsWith('/compare/'))} aria-current={pathname === '/compare/' ? 'page' : undefined}>
            <FaScaleBalanced className="hidden md:block h-3.5 w-3.5" aria-hidden="true" />
            Compare
          </Link>
          <Link to="/docs/getting-started/" className={navStyle(pathname.startsWith('/docs/'))} aria-current={pathname === '/docs/getting-started/' ? 'page' : undefined}>
            <FaBook className="hidden md:block h-3.5 w-3.5" aria-hidden="true" />
            Docs
          </Link>
          <span aria-hidden="true" className="h-5 w-px shrink-0 bg-slate-600/70 min-[375px]:mx-1 sm:mx-2" />
          <GuidesDropdown key={pathname} pathname={pathname} />
          <span aria-hidden="true" className="h-5 w-px shrink-0 bg-slate-600/70 min-[375px]:mx-1 sm:mx-2" />
          <a
            aria-label="Transmute on GitHub"
            href="https://github.com/transmute-app/transmute"
            target="_blank"
            rel="noopener"
            className={navStyle(false)}
          >
            <FaGithub className="h-4 w-4" />
            <span className="hidden md:inline">GitHub</span>
          </a>
        </nav>
      </div>
    </header>
  )
}
