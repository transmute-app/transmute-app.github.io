import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FaGithub } from 'react-icons/fa6'
import {
  LuArrowRight,
  LuBookOpen,
  LuChartColumn,
  LuChevronDown,
  LuCloud,
  LuCode,
  LuCpu,
  LuFilm,
  LuLayers,
  LuLock,
  LuMenu,
  LuServer,
  LuWorkflow,
  LuX,
} from 'react-icons/lu'
import guides from '../content/guides/metadata.json'
import Brand from './Brand'

const guideIcons: Record<string, typeof LuBookOpen> = {
  api: LuCode,
  n8n: LuWorkflow,
  batch: LuLayers,
  docker: LuServer,
  gpu: LuFilm,
  intel: LuCpu,
  benchmarks: LuChartColumn,
  cloudconvert: LuCloud,
  authentik: LuLock,
}

const pages = [
  { label: 'Conversions', path: '/conversions/' },
  { label: 'Compare', path: '/compare/' },
  { label: 'Docs', path: '/docs/getting-started/', section: '/docs/' },
]

export default function Header() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  const dropdown = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    function closeOutside(event: Event) {
      if (!(event.target instanceof Node)) return
      if (dropdown.current && !dropdown.current.contains(event.target)) dropdown.current.open = false
      if (!nav.current?.contains(event.target) && !toggle.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [])

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        if (dropdown.current?.open) {
          dropdown.current.open = false
          dropdown.current.querySelector('summary')?.focus()
        } else if (open) {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <div className="site-container header-inner">
        <Brand />
        <button
          ref={toggle}
          className="menu-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? <LuX /> : <LuMenu />}
        </button>
        <nav
          ref={nav}
          id="main-nav"
          aria-label="Main"
          className="main-nav"
          data-open={open}
          onClick={(event) => {
            if ((event.target as Element).closest('a')) {
              setOpen(false)
              if (dropdown.current) dropdown.current.open = false
            }
          }}
        >
          {pages.map((page) => (
            <Link
              key={page.path}
              to={page.path}
              aria-current={pathname === page.path ? 'page' : undefined}
              className={pathname.startsWith(page.section ?? page.path) ? 'is-active' : undefined}
            >
              {page.label}
            </Link>
          ))}
          <details ref={dropdown} key={pathname}>
            <summary className={guides.some((guide) => guide.path === pathname) ? 'is-active' : undefined}>
              Guides <LuChevronDown aria-hidden="true" />
            </summary>
            <ul>
              {guides.map((guide) => {
                const Icon = guideIcons[guide.article] ?? LuBookOpen
                return (
                  <li key={guide.path}>
                    <Link to={guide.path} aria-current={guide.path === pathname ? 'page' : undefined}>
                      <Icon aria-hidden="true" />
                      {guide.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </details>
        </nav>
        <a
          className="github-link"
          aria-label="Transmute on GitHub"
          href="https://github.com/transmute-app/transmute"
          target="_blank"
          rel="noopener"
        >
          <FaGithub aria-hidden="true" /> GitHub
        </a>
        <Link className="header-install" to="/docs/getting-started/">
          Get started <LuArrowRight aria-hidden="true" />
        </Link>
      </div>
    </header>
  )
}
