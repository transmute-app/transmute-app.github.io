import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import { buildSnapshot } from './conversion-catalog.js'

const repository = 'ghcr.io/transmute-app/transmute'
// CI resolves latest once so the exported data and the deployed digest agree.
const digest = process.env.TRANSMUTE_IMAGE_DIGEST
if (digest && !/^sha256:[0-9a-f]{64}$/.test(digest)) throw new Error('Invalid Transmute image digest')
const image = digest ? `${repository}@${digest}` : `${repository}:latest`
console.log(`Exporting supported conversions from ${image}`)
const output = execFileSync('docker', [
  'run', '--rm', digest ? '--pull=missing' : '--pull=always', '--network=none', '--entrypoint', 'sh', image,
  '-ec', 'python /app/backend/export_supported_conversions.py --output /tmp/paths.json >&2; cat /tmp/paths.json',
], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 16 * 1024 * 1024 })

const mediaTypes = JSON.parse(await readFile('src/data/media_types.json', 'utf8'))
const { graph, stats } = buildSnapshot(JSON.parse(output), mediaTypes)
await writeFile('src/data/conversions.json', JSON.stringify(graph, null, 2) + '\n')
await writeFile('src/data/catalogStats.json', JSON.stringify(stats, null, 2) + '\n')
console.log('Updated compatibility snapshot', stats)
