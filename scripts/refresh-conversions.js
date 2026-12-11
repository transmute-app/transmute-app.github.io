import { writeFile } from 'node:fs/promises'

const source = 'https://raw.githubusercontent.com/transmute-app/conversion-compatibility/main/supported_conversions.json'
const response = await fetch(source)
if (!response.ok) throw new Error(`Compatibility registry: HTTP ${response.status}`)
const pairs = await response.json()
if (!Array.isArray(pairs) || pairs.length === 0) throw new Error('Empty compatibility registry')
const graph = new Map()
for (const pair of pairs) {
  if (typeof pair.input_format !== 'string' || typeof pair.output_format !== 'string') {
    throw new Error('Invalid compatibility pair')
  }
  if (!graph.has(pair.input_format)) graph.set(pair.input_format, new Set())
  graph.get(pair.input_format).add(pair.output_format)
}
await writeFile('src/data/conversions.json', JSON.stringify(Object.fromEntries(
  [...graph].sort(([a], [b]) => a.localeCompare(b)).map(([input, outputs]) => [input, [...outputs].sort()]),
), null, 2) + '\n')
console.log('Updated compatibility snapshot. Review the diff and run npm run build before committing.')
