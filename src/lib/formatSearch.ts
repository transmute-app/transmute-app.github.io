import { formatCatalog, formatsById, matchesFormat } from './formatCatalog'

// Resolve exact IDs first. "png" should never select APNG for a conversion.
function resolveFormat(query: string) {
  const term = query.trim().toLowerCase().replace(/^\./, '')
  if (!term) return
  return (
    formatsById.get(term) ??
    formatCatalog.find(
      (format) =>
        format.aliases?.includes(term) || format.extensions?.includes(term) || format.name.toLowerCase() === term,
    )
  )
}

export function searchFormats(query: string, category: string, searchBy: string) {
  const parts = query.trim().split(/\s+to\s+|\s*(?:->|=>|→)\s*/i)
  const pair = parts.length === 2 && parts.every(Boolean)
  const inputQuery = pair || searchBy === 'format' ? parts[0] : ''
  const outputQuery = pair ? parts[1] : searchBy === 'output' ? query : ''
  const from = resolveFormat(inputQuery)
  const to = pair ? resolveFormat(outputQuery) : undefined
  const outputs = outputQuery
    ? new Set(
        (to ? [to] : formatCatalog.filter((format) => matchesFormat(format, outputQuery))).map((format) => format.id),
      )
    : undefined

  const results = formatCatalog.filter((format) => {
    if (category !== 'All' && format.category !== category) return false
    if (inputQuery && !(pair && from ? from === format : matchesFormat(format, inputQuery))) return false
    return !outputs || format.outputs.some((id) => outputs.has(id))
  })
  if (from) results.sort((a, b) => Number(b === from) - Number(a === from))

  return { results, outputs, selection: pair && from && to ? { from, to } : undefined }
}
