function isFormatId(id) {
  return typeof id === 'string' && /^[a-z0-9]+(?:[./_+-][a-z0-9]+)*$/i.test(id)
}

// The exporter records one path per converter. Keep all paths in the totals,
// but only one link per input/output pair in the format directory.
export function buildSnapshot(rows, mediaTypes) {
  if (!Array.isArray(rows) || !rows.length) throw new Error('Empty compatibility registry')

  const converters = new Set()
  const inputs = new Map()
  for (const row of rows) {
    if (typeof row?.converter_name !== 'string' || !row.converter_name.trim() ||
        !isFormatId(row.input_format) || !isFormatId(row.output_format)) {
      throw new Error('Invalid compatibility path')
    }
    const converter = row.converter_name.trim()
    const input = row.input_format.toLowerCase()
    const output = row.output_format.toLowerCase()
    converters.add(converter)
    if (!inputs.has(input)) inputs.set(input, new Map())
    const outputs = inputs.get(input)
    if (!outputs.has(output)) outputs.set(output, new Set())
    outputs.get(output).add(converter)
  }

  const graph = Object.fromEntries([...inputs].sort(([a], [b]) => a.localeCompare(b, 'en'))
    .map(([input, outputs]) => [input, [...outputs.keys()].sort()]))
  const pairs = [...inputs.values()].flatMap(outputs => [...outputs.values()])
  const stats = {
    formats: catalogFormats(graph, mediaTypes).length,
    conversions: pairs.reduce((sum, engines) => sum + engines.size, 0),
    converters: converters.size,
    uniquePairs: pairs.length,
    multiConverterPairs: pairs.filter(engines => engines.size > 1).length,
  }
  return { graph, stats }
}

// The registry determines support. Local metadata adds names, categories,
// aliases and sample files, which may arrive after a new format is released.
export function catalogFormats(graph, mediaTypes) {
  const metadata = new Map(mediaTypes.map(format => [format.id, format]))
  const ids = new Set([...Object.keys(graph), ...Object.values(graph).flat()])
  return [...ids].sort().filter(id => !metadata.get(id)?.hide).map(id =>
    metadata.get(id) ?? { id, full_name: id.toUpperCase(), extensions: [id], sample_file: 'None' },
  )
}
