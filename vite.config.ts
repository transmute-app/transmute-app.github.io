import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import fm from 'front-matter'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import mdx from '@mdx-js/rollup'
import remarkGfm from 'remark-gfm'
import remarkFrontmatter from 'remark-frontmatter'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import rehypeHighlight from 'rehype-highlight'
import {
  CONVERSIONS_METADATA,
  COMPARE_METADATA,
  DOCS_METADATA,
  formatPageTitle,
  formatMetadata,
  HOME_METADATA,
  normalizeRoutePath,
  toAbsoluteUrl,
  type RouteMetadata,
} from './src/seo.ts'

interface DocFrontMatter {
  title: string
  description?: string
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function replaceSeoTextTag(html: string, marker: string, tagName: string, value: string) {
  const pattern = new RegExp(`<${tagName}([^>]*)data-seo="${marker}"([^>]*)>[\\s\\S]*?<\\/${tagName}>`)
  return html.replace(pattern, `<${tagName}$1data-seo="${marker}"$2>${escapeHtml(value)}</${tagName}>`)
}

function replaceSeoAttrTag(html: string, marker: string, attrName: 'content' | 'href', value: string) {
  const escapedValue = escapeHtml(value)
  const markerPattern = `data-seo="${marker}"`
  const attrBeforeMarker = new RegExp(`(<(?:meta|link)\\b[^>]*\\b${attrName}=")[^"]*("[^>]*${markerPattern}[^>]*>)`)
  const attrAfterMarker = new RegExp(`(<(?:meta|link)\\b[^>]*${markerPattern}[^>]*\\b${attrName}=")[^"]*("[^>]*>)`)

  return html
    .replace(attrBeforeMarker, `$1${escapedValue}$2`)
    .replace(attrAfterMarker, `$1${escapedValue}$2`)
}

function applyRouteMetadata(html: string, metadata: RouteMetadata) {
  const title = formatPageTitle(metadata.title)
  const canonicalUrl = toAbsoluteUrl(metadata.path)
  const replacements: Array<[string, 'title' | 'content' | 'href', string]> = [
    ['title', 'title', title],
    ['description', 'content', metadata.description],
    ['canonical', 'href', canonicalUrl],
    ['og:url', 'content', canonicalUrl],
    ['og:title', 'content', title],
    ['og:description', 'content', metadata.description],
    ['twitter:url', 'content', canonicalUrl],
    ['twitter:title', 'content', title],
    ['twitter:description', 'content', metadata.description],
  ]

  return replacements.reduce((nextHtml, [marker, target, value]) => {
    if (target === 'title') {
      return replaceSeoTextTag(nextHtml, marker, 'title', value)
    }
    return replaceSeoAttrTag(nextHtml, marker, target, value)
  }, html)
}

interface MediaTypeEntry {
  id?: string
  full_name?: string
  hide?: boolean
  classification?: string
  description?: string
}

async function getRouteMetadata() {
  const docsDir = path.resolve(process.cwd(), 'src', 'content', 'docs')
  const mediaTypesPath = path.resolve(process.cwd(), 'src', 'data', 'catalogFormats.json')

  const [mediaTypesRaw, docFileNames] = await Promise.all([
    readFile(mediaTypesPath, 'utf8'),
    import('node:fs/promises').then((fs) => fs.readdir(docsDir)),
  ])

  const mdxFiles = docFileNames.filter((f) => f.endsWith('.mdx'))
  const mediaTypes = JSON.parse(mediaTypesRaw) as MediaTypeEntry[]

  const docRouteMetadata: RouteMetadata[] = await Promise.all(
    mdxFiles.map(async (file) => {
      const content = await readFile(path.join(docsDir, file), 'utf8')
      const { attributes } = fm<DocFrontMatter>(content)
      const slug = file.replace(/\.mdx$/, '')

      return {
        title: `${attributes.title} — Docs`,
        description: attributes.description ?? DOCS_METADATA.description,
        path: normalizeRoutePath(`/docs/${slug}`),
      }
    }),
  )

  const formatRouteMetadata = mediaTypes
    .filter((mt) => mt.id && !mt.hide)
    .map(formatMetadata)

  const comparisonEntries = JSON.parse(await readFile(path.resolve(process.cwd(), 'src/content/comparisons/metadata.json'), 'utf8')) as Array<{ slug: string; title: string; description: string }>
  const comparisonMetadata = comparisonEntries.map((entry) => ({ title: entry.title, description: entry.description, path: `/compare/${entry.slug}/` }))
  const guides: RouteMetadata[] = JSON.parse(await readFile(path.resolve(process.cwd(), 'src/content/guides/metadata.json'), 'utf8'))
  return [...guides, COMPARE_METADATA, ...comparisonMetadata, HOME_METADATA, DOCS_METADATA, CONVERSIONS_METADATA, ...docRouteMetadata, ...formatRouteMetadata]
}

function staticRouteHtmlPlugin(): Plugin {
  return {
    name: 'static-route-html',
    // Dev servers also run closeBundle on shutdown. Only a build has a fresh HTML shell.
    apply: 'build',
    async closeBundle() {
      const rootDir = process.cwd()
      const distDir = path.resolve(rootDir, 'dist')
      const distIndexPath = path.join(distDir, 'index.html')
      const [indexHtml, routes] = await Promise.all([
        readFile(distIndexPath, 'utf8'),
        getRouteMetadata(),
      ])

      await Promise.all(
        routes.map(async (route) => {
          const routeHtml = applyRouteMetadata(indexHtml, route)

          if (route.path === '/') {
            await writeFile(distIndexPath, routeHtml)
            return
          }

          const outputDir = path.join(distDir, route.path.replace(/^\//, ''))
          await mkdir(outputDir, { recursive: true })
          await writeFile(path.join(outputDir, 'index.html'), routeHtml)
        }),
      )
    },
  }
}

// Vite has already turned ?raw imports into JS strings. MDX must not compile
// those modules again; the documentation outline reads their original text.
function docsMdxPlugin() {
  const plugin = mdx({
      remarkPlugins: [remarkGfm, remarkFrontmatter, [remarkMdxFrontmatter, { name: 'frontmatter' }]],
      rehypePlugins: [[rehypeHighlight, { detect: false, ignoreMissing: true }]],
      providerImportSource: '@mdx-js/react',
    })
  const transform = plugin.transform
  return {
    ...plugin,
    transform(code: string, id: string) {
      if (id.split('?')[1]?.split('&').includes('raw')) return null
      return transform.call(this, code, id)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  base: '/',
  plugins: [
    docsMdxPlugin(),
    react(),
    ...(!isSsrBuild ? [staticRouteHtmlPlugin()] : []),
  ],
  build: {
    copyPublicDir: !isSsrBuild,
    rollupOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'highlight',
              test: /[\\/]node_modules[\\/](highlight\.js|lowlight|refractor|react-syntax-highlighter)[\\/]/,
            },
            {
              name: 'react-vendor',
              test: /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom)[\\/]/,
            },
          ],
        },
      },
    },
  },
}))
