#!/usr/bin/env node

/**
 * generate-seo.js
 *
 * Reads src/content/docs/*.mdx files and outputs:
 *   - public/sitemap.xml
 *   - public/llms.txt
 *   - public/llms-full.txt
 *
 * Usage:  node scripts/generate-seo.js
 */

import { copyFileSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import fm from 'front-matter'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PUBLIC = resolve(__dirname, '..', 'public')
const DOCS = resolve(__dirname, '..', 'src', 'content', 'docs')
const MEDIA_TYPES_PATH = resolve(__dirname, '..', 'src', 'data', 'media_types.json')
// Preserve the public registry URL; editable application data belongs in src.
copyFileSync(MEDIA_TYPES_PATH, resolve(PUBLIC, 'reference_data', 'media_types.json'))

const SITE_URL = 'https://transmute.sh'

function normalizeWhitespace(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim()
}

function stripMarkdownInline(value) {
  return normalizeWhitespace(
    String(value ?? '')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[*~]+/g, '')
      .replace(/(?<=\s|^)_+|_+(?=\s|$)/g, '')
      .replace(/\|/g, ' ')
      .replace(/\\([`*_{}[\]()#+.!-])/g, '$1')
  )
}

function slugifyHeading(value) {
  return stripMarkdownInline(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function parseDocSections(doc) {
  const lines = String(doc.body ?? '').split(/\r?\n/)
  const sections = []
  let currentSection = {
    title: doc.title,
    headingId: slugifyHeading(doc.title) || doc.slug,
    chunks: [],
  }

  let fence = ''
  for (const line of lines) {
    const marker = line.trim().match(/^(`{3,}|~{3,})/)
    if (marker) {
      if (!fence) fence = marker[1]
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = ''
      continue
    }

    const headingMatch = !fence && line.match(/^(#{1,6})\s+(.+)$/)
    if (headingMatch) {
      sections.push({
        title: currentSection.title,
        headingId: currentSection.headingId,
        text: normalizeWhitespace(currentSection.chunks.join(' ')),
      })

      const headingText = stripMarkdownInline(headingMatch[2]) || doc.title
      currentSection = {
        title: headingText,
        headingId: slugifyHeading(headingText) || doc.slug,
        chunks: [],
      }
      continue
    }

    const textLine = stripMarkdownInline(
      line
        .replace(/^>\s?/, '')
        .replace(/^[-*+]\s+/, '')
        .replace(/^\d+\.\s+/, '')
    )

    if (textLine) {
      currentSection.chunks.push(textLine)
    }
  }

  sections.push({
    title: currentSection.title,
    headingId: currentSection.headingId,
    text: normalizeWhitespace(currentSection.chunks.join(' ')),
  })

  return sections
    .filter((section, index) => section.text || section.title || index === 0)
    .map((section) => ({
      slug: doc.slug,
      title: doc.title,
      description: doc.description ?? '',
      sectionTitle: section.title,
      headingId: section.headingId,
      text: normalizeWhitespace(`${section.title} ${section.text} ${doc.description ?? ''} ${doc.slug}`),
    }))
}

// ── Shared intro block (used by llms.txt and llms-full.txt) ──────────

const INTRO = `# Transmute

> Transmute is a free, open-source, self-hosted file converter and compressor. Convert and compress images, video, audio, data, documents, 3D models, and more on your own hardware with Docker. No conversion credits or watermarks; file handling and resource limits are controlled by your deployment.

Transmute is a self-hosted alternative to cloud-based file converters like CloudConvert, FreeConvert, and Convertio. It runs entirely on your own hardware via Docker, keeping file processing on your instance. It supports converting between hundreds of formats across images (PNG, JPG, WebP, SVG, BMP, HEIC), video (MKV, MP4, MOV, AVI, WebM), audio (MP3, WAV, FLAC, AAC, OGG), documents (PDF, DOCX, TXT, Markdown, HTML), data (CSV, JSON, YAML, Parquet), 3D models (STL, OBJ, PLY, GLB, 3MF, DXF), diagrams (draw.io), fonts, subtitles, and more. It also compresses images, PDFs, audio, video, and GIFs to reduce file size while keeping the same format, with simple compression levels to balance quality and size. It has a clean web UI, a full REST API, built-in authentication with per-user data isolation, and eight built-in themes.

- License: MIT
- Source Code: https://github.com/transmute-app/transmute
- Docker Image: ghcr.io/transmute-app/transmute:latest`

// ── Static pages (non-doc routes) ────────────────────────────────────

const STATIC_PAGES = [
  { path: '/',             changefreq: 'weekly', priority: '1.0', label: 'Home', desc: 'Overview of the self-hosted file converter and compressor.' },
  { path: '/compare/', changefreq: 'monthly', priority: '0.7', label: 'Compare File Converters', desc: 'Compare Transmute with self-hosted, browser, desktop and cloud converters.' },
  ...JSON.parse(readFileSync(resolve(DOCS, '../guides/metadata.json'), 'utf8')).map((entry) => ({
    path: entry.path, changefreq: 'monthly', priority: '0.8', label: entry.title, desc: entry.description,
  })),
  ...JSON.parse(readFileSync(resolve(DOCS, '../comparisons/metadata.json'), 'utf8')).map((entry) => ({
    path: `/compare/${entry.slug}/`, changefreq: 'monthly', priority: '0.7', label: entry.title, desc: entry.description,
  })),
  { path: '/conversions/', changefreq: 'daily',  priority: '0.9', label: 'Supported Conversions', desc: 'Browse every file format conversion supported by Transmute.' },
]

// ── Load docs ────────────────────────────────────────────────────────

const mdxFiles = readdirSync(DOCS).filter((f) => f.endsWith('.mdx'))

const docs = mdxFiles
  .map((file) => {
    const raw = readFileSync(resolve(DOCS, file), 'utf-8')
    const { attributes, body } = fm(raw)
    const slug = file.replace(/\.mdx$/, '')
    return { slug, title: attributes.title, description: attributes.description, order: attributes.order ?? 99, body }
  })
  .sort((a, b) => a.order - b.order)

// ── Load media types ─────────────────────────────────────────────────

const mediaTypes = JSON.parse(readFileSync(MEDIA_TYPES_PATH, 'utf-8'))
  .filter((mt) => mt.id && !mt.hide)

// Keep homepage counts current without shipping the conversion graph in its bundle.
const conversionGraph = JSON.parse(readFileSync(resolve(__dirname, '../src/data/conversions.json'), 'utf-8'))
const visibleFormatIds = new Set(mediaTypes.map(({ id }) => id.toLowerCase()))
const publicPairs = new Set(Object.entries(conversionGraph).flatMap(([from, outputs]) =>
  visibleFormatIds.has(from.toLowerCase())
    ? outputs.filter((to) => visibleFormatIds.has(to.toLowerCase())).map((to) => `${from.toLowerCase()}:${to.toLowerCase()}`)
    : [],
))
writeFileSync(resolve(__dirname, '../src/data/catalogStats.json'), `${JSON.stringify({ formats: mediaTypes.length, conversions: publicPairs.size }, null, 2)}\n`)

// ── Generate sitemap.xml ─────────────────────────────────────────────

function generateSitemap() {
  const urls = [
    ...STATIC_PAGES.map(({ path, changefreq, priority }) =>
      `  <url>\n    <loc>${SITE_URL}${path}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`
    ),
    ...docs.map(({ slug }) =>
      `  <url>\n    <loc>${SITE_URL}/docs/${slug}/</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`
    ),
    ...mediaTypes.map(({ id }) =>
      `  <url>\n    <loc>${SITE_URL}/conversions/${id.replace(/\//g, '-')}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>`
    ),
  ]

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

// ── Generate llms.txt ────────────────────────────────────────────────

function generateLlmsTxt() {
  const docLinks = docs
    .map(({ slug, title, description }) =>
      `- [${title}](${SITE_URL}/docs/${slug}/): ${description}`)
    .join('\n')

  const pageLinks = STATIC_PAGES
    .filter((p) => p.label)
    .map(({ path, label, desc }) =>
      `- [${label}](${SITE_URL}${path}): ${desc}`)
    .join('\n')

  return `${INTRO}

## Documentation

${docLinks}

## Pages

${pageLinks}

## Optional

- [Full Documentation for LLMs](${SITE_URL}/llms-full.txt): Complete documentation content in a single file.
`
}

// ── Generate llms-full.txt ───────────────────────────────────────────

function generateLlmsFullTxt() {
  const sections = docs.map(({ body }) => body.trim()).join('\n\n---\n\n')
  return `${INTRO}\n\n---\n\n${sections}\n`
}

function generateDocsSearchIndex() {
  return JSON.stringify(
    docs.flatMap((doc) => parseDocSections(doc)),
    null,
    2,
  )
}

// ── Write files ──────────────────────────────────────────────────────

writeFileSync(resolve(PUBLIC, 'sitemap.xml'), generateSitemap())
writeFileSync(resolve(PUBLIC, 'llms.txt'), generateLlmsTxt())
writeFileSync(resolve(PUBLIC, 'llms-full.txt'), generateLlmsFullTxt())
writeFileSync(resolve(PUBLIC, 'docs-search.json'), generateDocsSearchIndex())

console.log('✓ sitemap.xml')
console.log('✓ llms.txt')
console.log('✓ llms-full.txt')
console.log('✓ docs-search.json')
