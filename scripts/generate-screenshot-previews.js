#!/usr/bin/env node

// Run with `node scripts/generate-screenshot-previews.js` after replacing a
// homepage screenshot. Requires the cwebp CLI; original PNG links stay intact.
import { execFileSync } from 'node:child_process'
import { mkdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const screenshots = fileURLToPath(new URL('../public/screenshots/', import.meta.url))
const output = resolve(screenshots, 'previews')
const galleries = ['post-conversion', 'workspace', 'files', 'jobs']
const themes = ['rubedo', 'citrinitas', 'viriditas', 'nigredo', 'albedo', 'aurora', 'caelum', 'argentum']
mkdirSync(output, { recursive: true })
for (const name of [...galleries, ...themes]) {
  for (const width of galleries.includes(name) ? [1440, 2940] : [640, 1280]) {
    const destination = resolve(output, `${name}-${width}.webp`)
    execFileSync('cwebp', ['-quiet', '-q', '90', '-m', '6', '-sharp_yuv', '-resize', String(width), '0', resolve(screenshots, `${name}.png`), '-o', destination])
    console.log(`${name}-${width}.webp: ${Math.round(statSync(destination).size / 1024)} KB`)
  }
}
