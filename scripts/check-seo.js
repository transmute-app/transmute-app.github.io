import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'

const sitemap = await readFile('dist/sitemap.xml', 'utf8')
const routes = [...sitemap.matchAll(/<loc>https:\/\/transmute\.sh([^<]*)<\/loc>/g)].map((m) => m[1])
assert.equal(routes.length, new Set(routes).size, 'Duplicate sitemap URLs')
const guides = JSON.parse(await readFile('src/content/guides/metadata.json', 'utf8'))
const guidePaths = new Set(guides.map(entry => entry.path))
const comparisons = JSON.parse(await readFile('src/content/comparisons/metadata.json', 'utf8'))
const titles = new Set()
const descriptions = new Set()
for (const route of routes) {
  const html = await readFile(`dist${route}index.html`, 'utf8')
  assert(html.includes(`<link rel="canonical" href="https://transmute.sh${route}"`), `Canonical mismatch: ${route}`)
  const dropdown = html.match(/<header\b[^>]*>[\s\S]*?<details\b[^>]*>([\s\S]*?)<\/details>/)?.[1]
  assert(dropdown?.includes('Guides'), `Missing Guides navigation: ${route}`)
  assert.deepEqual([...dropdown.matchAll(/href="([^"]+)"/g)].map(match => match[1]), [...guidePaths], `Guide links: ${route}`)
  const currentGuide = dropdown.match(/<a [^>]*aria-current="page"[^>]*>/)?.[0]
  assert.equal(currentGuide?.match(/href="([^"]+)"/)?.[1], guidePaths.has(route) ? route : undefined, `Current guide: ${route}`)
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
  if (route !== '/') {
    const headings = [...html.matchAll(/<h([1-6])\b/g)].map((match) => Number(match[1]))
    headings.forEach((level, index) => assert(level <= (headings[index - 1] ?? 0) + 1, `Skipped heading level: ${route}`))
  }
  assert.match(html, /<div id="root"><[\s\S]*<h1\b/, `No rendered page content: ${route}`)
  if (route !== '/' && route !== '/conversions/') {
    const data = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]))
    const breadcrumbs = data.find((entry) => entry['@type'] === 'BreadcrumbList')
    assert(breadcrumbs, `Missing breadcrumbs: ${route}`)
    assert.equal(breadcrumbs.itemListElement.at(-1).item, `https://transmute.sh${route}`)
    if (route.startsWith('/docs/')) {
      const entry = '/docs/getting-started/'
      const trail = route === entry ? ['/', entry] : ['/', entry, route]
      assert.deepEqual(breadcrumbs.itemListElement.map(crumb => crumb.item),
        trail.map(path => `https://transmute.sh${path}`), `Docs breadcrumb schema: ${route}`)
      const nav = html.match(/<nav aria-label="Breadcrumb"[^>]*>([\s\S]*?)<\/nav>/)?.[1]
      assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m => m[1]),
        trail.slice(0, -1), `Docs breadcrumb links: ${route}`)
    }
  }
  assert(!html.includes('<noscript>'), `Stale fallback: ${route}`)
  assert(!html.includes('<!--$?-->') && !html.includes('id="S:'), `Content requires a reveal script: ${route}`)
  assert(!html.includes('<!--$!-->'), `Aborted server render: ${route}`)
  assert(!html.includes('name="robots" content="noindex'), `Noindex URL in sitemap: ${route}`)
  for (const match of html.matchAll(/href="(\/[^"?#]*)[^"\s]*"/g)) {
    if (match[1].endsWith('/')) await access(`dist${match[1]}index.html`)
  }
}
const directory = await readFile('dist/compare/index.html', 'utf8')
const home = await readFile('dist/index.html', 'utf8')
const discovery = await readFile('dist/llms.txt', 'utf8')
for (const { slug, name, guide, sources } of comparisons) {
  const path = `/compare/${slug}/`
  assert(routes.includes(path) && directory.includes(`href="${path}"`), `Missing comparison: ${path}`)
  const html = await readFile(`dist${path}index.html`, 'utf8')
  const table = html.indexOf('id="side-by-side"')
  assert(table >= 0 && table < html.indexOf('id="workspace-heading"'), `Missing or misplaced comparison: ${path}`)
  assert(html.includes(`<th scope="col">${name}</th>`) && html.includes(`href="${guide}"`))
  assert(sources.length && sources.every(([, url]) => html.includes(`href="${url}"`)))
}
for (const path of guidePaths) {
  assert(routes.includes(path) && home.includes(`href="${path}"`) && discovery.includes(`https://transmute.sh${path}`), `Undiscoverable guide: ${path}`)
  const html = await readFile(`dist${path}index.html`, 'utf8')
  assert(html.includes('id="instructions"') && html.includes('<article'), `Missing instructions: ${path}`)
  for (const match of html.matchAll(/<a [^>]*href="(\/[^"]*)"[^>]*download/g)) await access(`dist${match[1]}`)
}
for (const path of routes.filter(path => guidePaths.has(path) || path.startsWith('/compare/'))) {
  const html = await readFile(`dist${path}index.html`, 'utf8')
  for (const [, target, anchor] of html.matchAll(/href="(\/[^"?#]*)?#([^"]+)"/g)) {
    const page = target ? await readFile(`dist${target}index.html`, 'utf8') : html
    assert(page.includes(`id="${anchor}"`), `Broken section link on ${path}: ${target ?? ''}#${anchor}`)
  }
}
// Keep the prerendered comparison and the downloadable browser measurements in sync.
const benchmark = await readFile('dist/guides/transmute-vs-convertx-vs-vert/index.html', 'utf8')
const csv = await readFile('dist/benchmarks/mkv-to-mp4-2026-12-12.csv', 'utf8')
const runs = csv.trim().split(/\r?\n/).slice(1).map(line => line.split(','))
assert.equal(runs.length, 20)
for (const app of ['Transmute-Low', 'Transmute-Medium', 'ConvertX', 'VERT']) {
  const samples = runs.filter(row => row[0] === app)
  assert.deepEqual(samples.map(row => Number(row[3])), [0, 1, 2, 3, 4])
  const times = samples.slice(1).map(row => Number(row[4])).sort((a, b) => a - b)
  const seconds = ((times[1] + times[2]) / 2000).toFixed(2)
  assert(benchmark.includes(seconds + ' s'), 'Missing median for ' + app)
  const sizes = new Set(samples.map(row => row[5]))
  assert.equal(sizes.size, 1)
  assert(benchmark.includes((Number(samples[0][5]) / 1e6).toFixed(2) + ' MB'), 'Missing size for ' + app)
}

const workflow = JSON.parse(await readFile('dist/examples/transmute-n8n.json', 'utf8'))
assert.equal(workflow.active, false)
assert.equal(workflow.nodes[0].type, 'n8n-nodes-base.manualTrigger')
for (const [index, node] of workflow.nodes.entries()) {
  assert(!node.credentials && !node.parameters.headerParameters, 'Never publish workflow credentials')
  if (index) assert.equal(workflow.connections[workflow.nodes[index - 1].name].main[0][0].node, node.name)
  if (index < 2) assert(!node.parameters.authentication, 'Sample request must be public')
  else {
    assert.equal(node.parameters.genericAuthType, 'httpHeaderAuth')
    assert.match(node.parameters.url, /^=?http:\/\/localhost:3313\/api\//)
  }
}
assert.deepEqual(workflow.nodes.slice(2).map(node => node.parameters.url), [
  'http://localhost:3313/api/files', 'http://localhost:3313/api/conversions', '=http://localhost:3313/api/files/{{ $json.id }}',
])
assert(workflow.nodes[3].parameters.jsonBody.includes('$json.metadata.id'))
assert.equal(workflow.nodes[4].parameters.options.response.response.responseFormat, 'file')
console.log(`Verified ${guidePaths.size} guides, ${comparisons.length} comparisons and the n8n workflow.`)
assert(!routes.includes('/conversions/unsigned/'), 'Hidden format is indexable')
const tgs = (await readFile('dist/conversions/tgs/index.html', 'utf8')).replaceAll('<!-- -->', '')
assert.match(tgs, /<title[^>]*>TGS Converter — Create &amp; Convert Telegram Stickers \| Transmute<\/title>/)
assert.match(tgs, /<h1[^>]*>TGS Converter — Create &amp; Convert Telegram Stickers<\/h1>/)
assert.match(tgs, /experimental TGS export/i)
for (const input of ['gif', 'webm', 'mp4', 'png', 'webp', 'svg']) {
  assert(tgs.includes(`href="/conversions/tgs/?from=${input}#conversion-workflow"`), `Missing ${input} → TGS instructions`)
}
for (const output of ['gif', 'webp', 'apng', 'mp4', 'json']) {
  assert(tgs.includes(`href="/conversions/tgs/?to=${output}#conversion-workflow"`), `Missing TGS → ${output} instructions`)
}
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
const activeFormats = JSON.parse(await readFile('src/data/catalogFormats.json', 'utf8'))
const stats = JSON.parse(await readFile('src/data/catalogStats.json', 'utf8'))
const idsBySlug = new Map(activeFormats.map(({ id }) => [id.replace(/\//g, '-'), id]))
assert.equal(idsBySlug.size, stats.formats, 'Format count must match the active catalog')
assert.equal(Object.values(conversionGraph).flat().length, stats.uniquePairs, 'Pair count must match the graph')
const conversionsPage = (await readFile('dist/conversions/index.html', 'utf8')).replaceAll('<!-- -->', '')
const paths = stats.conversions.toLocaleString('en-US')
assert(home.replaceAll('<!-- -->', '').includes(`${stats.formats} formats. <span>${paths} conversion paths.`))
assert(conversionsPage.includes(`<strong>${stats.formats}</strong><span>file formats</span>`))
assert(conversionsPage.includes(`<strong>${paths}</strong><span>conversion paths</span>`))
assert(conversionsPage.includes(`${stats.converters} converters support ${stats.uniquePairs.toLocaleString('en-US')} unique input → output pairs`))
assert(conversionsPage.includes(`${stats.multiConverterPairs.toLocaleString('en-US')} pairs work with more than one converter`))
const linkedPairs = new Set()
let pairLinks = 0
for (const route of routes.filter((route) => route.startsWith('/conversions/'))) {
  const html = await readFile(`dist${route}index.html`, 'utf8')
  for (const match of html.matchAll(/href="(\/conversions\/[^" ]+\/\?[^" ]+#conversion-workflow)"/g)) {
    const url = new URL(match[1].replaceAll('&amp;', '&'), 'https://transmute.sh')
    const context = idsBySlug.get(url.pathname.split('/')[2])
    const from = url.searchParams.get('from') ?? context
    const to = url.searchParams.get('to') ?? context
    assert(context && from && to && conversionGraph[from]?.includes(to), `Invalid conversion selection: ${url}`)
    linkedPairs.add(`${from}:${to}`)
    pairLinks++
  }
}
const visible = new Set(idsBySlug.values())
for (const [from, outputs] of Object.entries(conversionGraph)) {
  if (!visible.has(from)) continue
  for (const to of outputs) {
    if (visible.has(to)) assert(linkedPairs.has(`${from}:${to}`), `Missing conversion: ${from} → ${to}`)
  }
}
if (conversionGraph.p7m?.includes('unsigned')) {
  const p7m = await readFile('dist/conversions/p7m/index.html', 'utf8')
  assert(p7m.includes('Extract the original file') && !p7m.includes('?to=unsigned'))
}
console.log(`Conversion flow checks passed for ${pairLinks} supported pair links.`)
