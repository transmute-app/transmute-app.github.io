import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { trackAction } from '../lib/analytics'

type LinkProps = { className: string; children: ReactNode }

// Only installation calls to action use this component. Docs navigation uses a normal Link.
export function DockerInstallLink({ className, children }: LinkProps) {
  return (
    <Link to="/docs/getting-started/" className={className} onClick={() => trackAction('install_click', 'docker')}>
      {children}
    </Link>
  )
}

export function PikaPodsLink({ className, children, ...props }: LinkProps & { 'aria-label'?: string }) {
  return (
    <a
      href="https://www.pikapods.com/pods?run=transmute"
      className={className}
      onClick={() => trackAction('pikapods_click', 'pikapods')}
      {...props}
    >
      {children}
    </a>
  )
}
