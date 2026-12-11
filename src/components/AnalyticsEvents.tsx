import { useEffect } from 'react'

// Intent signals, not completed installations. No filenames, query strings or file data.
export default function AnalyticsEvents() {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (!link) return
      const href = link.getAttribute('href') ?? ''
      const method = href.replace(/\/$/, '') === '/docs/getting-started' ? 'docker'
        : href === 'https://www.pikapods.com/pods?run=transmute' ? 'pikapods' : null
      if (!method) return
      const analytics = window as Window & { gtag?: (command: string, name: string, parameters: Record<string, string>) => void }
      analytics.gtag?.('event', 'install_click', { method, source_path: window.location.pathname })
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])
  return null
}
