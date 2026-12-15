import { formatGuides } from './content/formatGuides.ts'

export interface RouteMetadata {
  title: string
  description: string
  path: string
}

export const BASE_TITLE = 'Transmute'
export const SITE_URL = 'https://transmute.sh'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/screenshots/workspace.png`

export const HOME_METADATA: RouteMetadata = {
  title: 'Self-Hosted File Converter (Open Source)',
  description:
    'Transmute is a free, open-source file converter you can self-host with Docker. Convert and compress files in the web UI or via the REST API. No watermarks.',
  path: '/',
}

export const DOCS_METADATA: RouteMetadata = {
  title: 'Documentation',
  description:
    'Transmute documentation — learn how to install, configure, and use the self-hosted file converter.',
  path: '/docs/',
}

export const CONVERSIONS_METADATA: RouteMetadata = {
  title: 'Supported File Conversions — Browse Formats',
  description:
    'Find supported file formats and conversion options in Transmute. Search images, video, audio, documents and data, then convert on your own instance.',
  path: '/conversions/',
}

export function normalizeRoutePath(path: string) {
  if (!path || path === '/') {
    return '/'
  }

  return path.endsWith('/') ? path : `${path}/`
}

export function formatPageTitle(title: string) {
  return title.toLowerCase().includes(BASE_TITLE.toLowerCase())
    ? title
    : `${title} — ${BASE_TITLE}`
}

export function toAbsoluteUrl(path: string) {
  return new URL(normalizeRoutePath(path), SITE_URL).toString()
}

export function formatMetadata(mt: { id?: string; full_name?: string; description?: string }): RouteMetadata {
  const id = mt.id ?? ''
  const guide = formatGuides[id]
  return {
    title: guide?.title ?? `${id.toUpperCase()} Converter — ${mt.full_name ?? id.toUpperCase()}`,
    description: guide?.description ?? `Convert ${id.toUpperCase()} files with Transmute, a free, self-hosted file converter. Explore supported input and output formats and install your own instance.`,
    path: `/conversions/${id.replace(/\//g, '-')}/`,
  }
}

export const COMPARE_METADATA: RouteMetadata = {
  title: 'Compare File Converters: Self-Hosted & Cloud',
  description: 'Compare Transmute with ConvertX, VERT, CloudConvert, Convertio, Zamzar and HandBrake. See where files run, how to automate and which tool fits your workflow.',
  path: '/compare/',
}
