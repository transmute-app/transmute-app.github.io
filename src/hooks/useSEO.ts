import { useEffect } from 'react'
import { formatPageTitle, normalizeRoutePath, SITE_URL } from '../seo.ts'

interface SEOProps {
  title: string
  description?: string
  path?: string
  noindex?: boolean
}

/**
 * Updates document title, meta description, canonical, and OG tags on route change.
 * Build-time metadata comes from the same route definitions; this handles SPA navigation.
 */
export function useSEO({ title, description, path, noindex = false }: SEOProps) {
  useEffect(() => {
    const fullTitle = formatPageTitle(title)

    const robots = document.querySelector('meta[name="robots"]')
    robots?.setAttribute('content', noindex ? 'noindex, follow' : 'index, follow')

    // Title
    document.title = fullTitle

    // Meta description
    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]') as HTMLMetaElement | null
      if (!metaDesc) {
        metaDesc = document.createElement('meta')
        metaDesc.name = 'description'
        document.head.appendChild(metaDesc)
      }
      metaDesc.content = description

      // OG description
      const ogDesc = document.querySelector('meta[property="og:description"]') as HTMLMetaElement | null
      if (ogDesc) ogDesc.content = description
      const twDesc = document.querySelector('meta[name="twitter:description"]') as HTMLMetaElement | null
      if (twDesc) twDesc.content = description
    }

    // OG title
    const ogTitle = document.querySelector('meta[property="og:title"]') as HTMLMetaElement | null
    if (ogTitle) ogTitle.content = fullTitle
    const twTitle = document.querySelector('meta[name="twitter:title"]') as HTMLMetaElement | null
    if (twTitle) twTitle.content = fullTitle

    // Canonical + OG URL
    if (path !== undefined) {
      const url = `${SITE_URL}${normalizeRoutePath(path)}`
      const canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
      if (canonical) canonical.href = url
      const ogUrl = document.querySelector('meta[property="og:url"]') as HTMLMetaElement | null
      if (ogUrl) ogUrl.content = url
      const twUrl = document.querySelector('meta[name="twitter:url"]') as HTMLMetaElement | null
      if (twUrl) twUrl.content = url
    }
  }, [title, description, path, noindex])
}
