import { readFile, writeFile } from 'node:fs/promises'
import { render } from '../dist-server/entry-server.js'

const sitemap = await readFile('dist/sitemap.xml', 'utf8')
const routes = [...sitemap.matchAll(/<loc>https:\/\/transmute\.sh([^<]*)<\/loc>/g)].map((m) => m[1])
for (const route of routes) {
  const file = `dist${route}index.html`
  const template = await readFile(file, 'utf8')
  const body = await render(route)
  if (!body.includes('<h1')) throw new Error(`Missing primary heading: ${route}`)
  await writeFile(file, template.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`))
}
console.log(`Prerendered ${routes.length} pages with their React content and links.`)
