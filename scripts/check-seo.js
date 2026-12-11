import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'

const sitemap = await readFile('dist/sitemap.xml', 'utf8')
const routes = [...sitemap.matchAll(/<loc>https:\/\/transmute\.sh([^<]*)<\/loc>/g)].map((m) => m[1])
assert.equal(routes.length, new Set(routes).size, 'Duplicate sitemap URLs')
const titles = new Set()
const descriptions = new Set()
for (const route of routes) {
  const html = await readFile(`dist${route}index.html`, 'utf8')
  assert(html.includes(`<link rel="canonical" href="https://transmute.sh${route}"`), `Canonical mismatch: ${route}`)
  const title = html.match(/<title[^>]*>(.*?)<\/title>/s)?.[1]
  assert(title && !titles.has(title), `Missing or duplicate title: ${route}`)
  titles.add(title)
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1]
  assert(description && !descriptions.has(description), `Missing or duplicate description: ${route}`)
  descriptions.add(description)
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1, `Expected one primary heading: ${route}`)
  let insideLink = false
  for (const match of html.matchAll(/<\/?a(?:\s[^>]*|)>/g)) {
    if (match[0].startsWith('</')) insideLink = false
    else {
      assert(!insideLink, `Nested links break HTML parsing and hydration: ${route}`)
      insideLink = true
    }
  }
  if (route.startsWith('/compare/') || route.startsWith('/conversions/') || route.startsWith('/docs/')) {
    const headings = [...html.matchAll(/<h([1-6])\b/g)].map((match) => Number(match[1]))
    headings.forEach((level, index) => assert(level <= (headings[index - 1] ?? 0) + 1, `Skipped heading level: ${route}`))
  }
  assert.match(html, /<div id="root"><[\s\S]*<h1\b/, `No rendered page content: ${route}`)
  if (route.startsWith('/conversions/') && route !== '/conversions/' || route.startsWith('/compare/') || route.startsWith('/docs/')) {
    const data = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]))
    const breadcrumbs = data.find((entry) => entry['@type'] === 'BreadcrumbList')
    assert(breadcrumbs, `Missing breadcrumbs: ${route}`)
    assert.equal(breadcrumbs.itemListElement.at(-1).item, `https://transmute.sh${route}`)
  }
  assert(!html.includes('<noscript>'), `Stale fallback: ${route}`)
  assert(!html.includes('<!--$?-->') && !html.includes('id="S:'), `Content requires a reveal script: ${route}`)
  assert(!html.includes('<!--$!-->'), `Aborted server render: ${route}`)
  assert(!html.includes('name="robots" content="noindex'), `Noindex URL in sitemap: ${route}`)
  for (const match of html.matchAll(/href="(\/[^"?#]*)[^"\s]*"/g)) {
    if (match[1].endsWith('/')) await access(`dist${match[1]}index.html`)
  }
}
assert(routes.includes('/compare/convertx/'))
assert(routes.includes('/compare/cloudconvert/'))
assert(!routes.includes('/conversions/unsigned/'), 'Hidden format is indexable')
const tgs = await readFile('dist/conversions/tgs/index.html', 'utf8')
assert(!tgs.includes('Convert to .<!-- -->tgs'), 'Unsupported TGS output claim')
const sav = await readFile('dist/conversions/sav/index.html', 'utf8')
assert(sav.includes('PDF is not a direct output'), 'Missing SAV PDF limitation')
const notFound = await readFile('dist/404.html', 'utf8')
assert(notFound.includes('noindex, follow'))
assert(!notFound.includes('l.replace('), '404 must not redirect to a successful homepage response')
console.log(`SEO checks passed for ${routes.length} rendered routes, their canonical URLs and internal route links.`)

// Search results and page outlines must land on real, prerendered section IDs.
const searchEntries = JSON.parse(await readFile('dist/docs-search.json', 'utf8'))
for (const entry of searchEntries) {
  const html = await readFile(`dist/docs/${entry.slug}/index.html`, 'utf8')
  assert(html.includes(`id="${entry.headingId}"`), `Broken search anchor: ${entry.slug}#${entry.headingId}`)
}
for (const route of routes.filter((route) => route.startsWith('/docs/'))) {
  const html = await readFile(`dist${route}index.html`, 'utf8')
  assert(html.includes('class="docs-toc"'), `Missing section outline: ${route}`)
  for (const match of html.matchAll(/href="#([^"]+)"/g)) {
    assert(html.includes(`id="${match[1]}"`), `Broken section link: ${route}#${match[1]}`)
  }
}
const docsAlias = await readFile('dist/docs/index.html', 'utf8')
assert(docsAlias.includes('http-equiv="refresh" content="0;url=/docs/getting-started/"'))
assert(docsAlias.includes('rel="canonical" href="https://transmute.sh/docs/getting-started/"'))
assert(!routes.includes('/docs/'), 'Docs alias must not duplicate Getting Started in the sitemap')
console.log(`Documentation checks passed: ${searchEntries.length} search targets, section outlines, and direct Getting Started entry.`)

const conversionGraph = JSON.parse(await readFile('src/data/conversions.json', 'utf8'))
const formatData = JSON.parse(await readFile('src/data/media_types.json', 'utf8'))
assert.deepEqual(JSON.parse(await readFile('dist/reference_data/media_types.json', 'utf8')), formatData, 'Published format registry must match the source data')
const idsBySlug = new Map(formatData.filter((format) => format.id).map((format) => [format.id.replace(/\//g, '-'), format.id]))
let pairLinks = 0
for (const route of routes.filter((route) => route.startsWith('/conversions/'))) {
  const html = await readFile(`dist${route}index.html`, 'utf8')
  for (const match of html.matchAll(/href="(\/conversions\/[^" ]+\/\?[^" ]+#conversion-workflow)"/g)) {
    const url = new URL(match[1].replaceAll('&amp;', '&'), 'https://transmute.sh')
    const context = idsBySlug.get(url.pathname.split('/')[2])
    const from = url.searchParams.get('from') ?? context
    const to = url.searchParams.get('to') ?? context
    assert(context && from && to && conversionGraph[from]?.includes(to), `Invalid conversion selection: ${url}`)
    pairLinks++
  }
}
assert(pairLinks > 0, 'Missing pair-preserving conversion links')
for (const competitor of ['cloudconvert', 'convertx']) {
  const html = await readFile(`dist/compare/${competitor}/index.html`, 'utf8')
  assert(html.indexOf('id="side-by-side"') < html.indexOf('id="workspace-heading"'), 'Comparison evidence must precede the product showcase')
}
console.log(`Conversion flow checks passed for ${pairLinks} supported pair links and comparison section order.`)
