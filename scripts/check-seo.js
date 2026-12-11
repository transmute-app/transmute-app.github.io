import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'

const sitemap = await readFile('dist/sitemap.xml', 'utf8')
const routes = [...sitemap.matchAll(/<loc>https:\/\/transmute\.sh([^<]*)<\/loc>/g)].map((m) => m[1])
assert.equal(routes.length, new Set(routes).size, 'Duplicate sitemap URLs')
const titles = new Set()
for (const route of routes) {
  const html = await readFile(`dist${route}index.html`, 'utf8')
  assert(html.includes(`<link rel="canonical" href="https://transmute.sh${route}"`), `Canonical mismatch: ${route}`)
  const title = html.match(/<title[^>]*>(.*?)<\/title>/s)?.[1]
  assert(title && !titles.has(title), `Missing or duplicate title: ${route}`)
  titles.add(title)
  assert.match(html, /<div id="root"><[\s\S]*<h1\b/, `No rendered page content: ${route}`)
  if (route.startsWith('/conversions/') && route !== '/conversions/' || route.startsWith('/compare/')) {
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
assert(tgs.includes('it does not create them'), 'Missing TGS input-only limitation')
assert(!tgs.includes('Convert to .<!-- -->tgs'), 'Unsupported TGS output claim')
const sav = await readFile('dist/conversions/sav/index.html', 'utf8')
assert(sav.includes('PDF is not a direct output'), 'Missing SAV PDF limitation')
const notFound = await readFile('dist/404.html', 'utf8')
assert(notFound.includes('noindex, follow'))
assert(!notFound.includes('l.replace('), '404 must not redirect to a successful homepage response')
console.log(`SEO checks passed for ${routes.length} rendered routes, their canonical URLs and internal route links.`)
