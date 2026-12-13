import { mediaTypes, conversions } from './conversionData'
import { buildCategoryMetadata, getCategory } from './categories'

export function formatSlug(id: string) {
  return id.toLowerCase().replace(/\//g, '-')
}

const categoryMetadata = buildCategoryMetadata(mediaTypes)
const visibleIds = new Set(mediaTypes.filter((format) => format.id && !format.hide).map((format) => format.id!.toLowerCase()))
const outputs = new Map<string, Set<string>>()
const inputs = new Map<string, Set<string>>()
// The exporter uses "unsigned" when the output is the file inside a signed container.
const signedContainers = new Set<string>()
for (const pair of conversions) {
  const from = pair.input_format.toLowerCase()
  const to = pair.output_format.toLowerCase()
  if (to === 'unsigned') signedContainers.add(from)
  if (!visibleIds.has(from) || !visibleIds.has(to)) continue
  if (!outputs.has(from)) outputs.set(from, new Set())
  if (!inputs.has(to)) inputs.set(to, new Set())
  outputs.get(from)!.add(to)
  inputs.get(to)!.add(from)
}

export const formatCatalog = mediaTypes.filter((format) => format.id && !format.hide).map((format) => {
  const id = format.id!.toLowerCase()
  return {
    ...format,
    id,
    name: format.full_name ?? id.toUpperCase(),
    slug: formatSlug(id),
    category: getCategory(categoryMetadata.formatToCategory, id),
    extractsOriginal: signedContainers.has(id),
    outputs: [...(outputs.get(id) ?? [])].sort(),
    inputs: [...(inputs.get(id) ?? [])].sort(),
  }
}).sort((a, b) => a.id.localeCompare(b.id))

export type CatalogFormat = (typeof formatCatalog)[number]
export const formatsById = new Map(formatCatalog.map((format) => [format.id, format]))
export const formatCategories = categoryMetadata.orderedCategories.filter((category) => formatCatalog.some((format) => format.category === category))

export function matchesFormat(format: CatalogFormat, query: string) {
  const normalized = query.trim().toLowerCase().replace(/^\./, '')
  return [format.id, format.name, ...(format.aliases ?? []), ...(format.extensions ?? [])]
    .some((value) => value.toLowerCase().includes(normalized))
}

// Rank suggestions by the file's job, rather than applying image priorities to
// video, ebooks and data. The complete compatibility list is never filtered.
const categoryOrder: Record<string, string[]> = {
  Image: ['webp', 'png', 'jpeg', 'avif', 'tiff', 'gif', 'pdf'],
  Video: ['mp4', 'webm', 'mkv', 'mov', 'mp3', 'gif', 'wav'],
  Audio: ['mp3', 'flac', 'wav', 'aac', 'm4a', 'ogg', 'opus'],
  Ebook: ['epub', 'kepub', 'pdf', 'azw3', 'mobi', 'txt', 'docx'],
  Data: ['csv', 'xlsx', 'json', 'parquet', 'jsonl', 'tsv', 'feather', 'sqlite'],
  Document: ['pdf', 'docx', 'odt', 'txt', 'html', 'md', 'epub'],
  Comic: ['cbz', 'pdf', 'zip', 'cbr', 'cb7'],
  Archive: ['zip', '7z', 'tar', 'gz'],
  Model: ['stl', 'obj', 'glb', 'ply', '3mf'],
  Subtitle: ['srt', 'vtt', 'ass', 'ssa'],
  Font: ['woff2', 'woff', 'ttf', 'otf'],
}
const formatOrder: Record<string, string[]> = {
  tgs: ['gif', 'webp', 'apng', 'json'],
  blp: ['png', 'tga', 'dds', 'webp'],
  parquet: ['csv', 'xlsx', 'json', 'feather', 'jsonl'],
  png: ['webp', 'jpeg', 'avif', 'tiff', 'pdf'],
}

export function previewFormats(ids: string[], contextId: string, direction: 'outputs' | 'inputs' = 'outputs') {
  const context = formatsById.get(contextId)
  const preferred = (direction === 'outputs' ? formatOrder[contextId] : undefined) ?? categoryOrder[context?.category ?? ''] ?? []
  return [...ids].sort((a, b) => {
    const rank = (id: string) => {
      const index = preferred.indexOf(id)
      if (index >= 0) return index
      return preferred.length + (formatsById.get(id)?.category === context?.category ? 0 : 1)
    }
    return rank(a) - rank(b) || a.localeCompare(b)
  })
}

export function conversionHref(from: string, to: string, contextId = from) {
  const params = new URLSearchParams(contextId === from ? { to } : { from })
  return `/conversions/${formatSlug(contextId)}/?${params}#conversion-workflow`
}

export function selectedConversion(format: CatalogFormat, search: string) {
  const params = new URLSearchParams(search)
  if (params.has('from') === params.has('to')) return undefined
  const from = formatsById.get(params.get('from') ?? format.id)
  const to = formatsById.get(params.get('to') ?? format.id)
  if (!from || !to || !from.outputs.includes(to.id)) return undefined
  return { from, to }
}
