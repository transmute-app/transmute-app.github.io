import { docs } from './index'
import { slugifyHeading, stripFrontmatter, stripMarkdownInline } from '../../lib/docsText'

export const docGroups = [
  { id: 'start', title: 'Start here', slugs: ['getting-started', 'converting-files', 'authentication'] },
  { id: 'use', title: 'Use Transmute', slugs: ['from-url', 'settings-reference', 'quality-reference', 'nvidia-benchmarks', 'intel-benchmarks', 'themes'] },
  { id: 'host', title: 'Run your instance', slugs: ['environment-variables', 'reverse-proxy', 'oidc'] },
  { id: 'build', title: 'Build on Transmute', slugs: ['api-reference', 'pdf-styling', 'translations'] },
].map((group) => ({ ...group, entries: group.slugs.map((slug) => docs.find((doc) => doc.slug === slug)!).filter(Boolean) }))

export const orderedDocs = docGroups.flatMap((group) => group.entries)
export const docLabels: Record<string, string> = {
  'getting-started': 'Getting started', 'converting-files': 'Your first conversion',
  authentication: 'Accounts & API keys', 'from-url': 'Import from a URL',
  'settings-reference': 'Settings & defaults', 'quality-reference': 'Quality settings',
  'nvidia-benchmarks': 'NVIDIA benchmarks',
  'intel-benchmarks': 'Intel benchmarks',
  'environment-variables': 'Environment variables', 'reverse-proxy': 'Reverse proxy & sub-path',
  oidc: 'Single sign-on', 'api-reference': 'REST API', 'pdf-styling': 'PDF styling', translations: 'Translations',
}

export function docOutline(content: string) {
  let fence = ''
  return stripFrontmatter(content).split(/\r?\n/).flatMap((line) => {
    const marker = line.trim().match(/^(`{3,}|~{3,})/)
    if (marker) {
      if (!fence) fence = marker[1]
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = ''
      return []
    }
    if (fence) return []
    const heading = line.match(/^##\s+(.+)$/)
    return heading ? [{ title: stripMarkdownInline(heading[1]), id: slugifyHeading(heading[1]) }] : []
  })
}
