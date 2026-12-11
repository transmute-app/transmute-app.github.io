import { useEffect, useLayoutEffect, useRef } from 'react'
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom'
import { useSEO } from '../hooks/useSEO'
import { DOCS_METADATA } from '../seo.ts'
import { getDocBySlug } from '../content/docs/index.ts'
import { DocsProvider } from '../components/DocsProvider.tsx'
import DocSearch from '../components/DocSearch.tsx'
import Breadcrumbs from '../components/Breadcrumbs'
import NotFound from './NotFound'
import { docGroups, orderedDocs, docLabels, docOutline } from '../content/docs/navigation'
import { FaArrowLeft, FaArrowRight, FaChevronDown, FaGithub } from 'react-icons/fa6'

function forceScrollTop() {
  window.scrollTo(0, 0)
}

function clearSearchHighlights(root: HTMLElement) {
  root.querySelectorAll('mark[data-doc-search-highlight="true"]').forEach((mark) => {
    const parent = mark.parentNode
    if (!parent) {
      return
    }

    parent.replaceChild(document.createTextNode(mark.textContent ?? ''), mark)
    parent.normalize()
  })
}

function getSectionNodes(root: HTMLElement, sectionId: string) {
  const heading = root.querySelector<HTMLElement>(`#${CSS.escape(sectionId)}`)
  if (!heading || !/^H[1-6]$/.test(heading.tagName)) {
    return [root]
  }

  const headingLevel = Number(heading.tagName.slice(1))
  const nodes: Node[] = []
  let current: ChildNode | null = heading

  while (current) {
    if (current !== heading && current instanceof HTMLElement && /^H[1-6]$/.test(current.tagName)) {
      const currentLevel = Number(current.tagName.slice(1))
      if (currentLevel <= headingLevel) {
        break
      }
    }

    nodes.push(current)
    current = current.nextSibling
  }

  return nodes.length > 0 ? nodes : [root]
}

function findAndHighlight(nodes: Node[], lowerMatch: string, matchLength: number, filter: 'prose' | 'code' | 'heading') {
  for (const node of nodes) {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
      acceptNode(textNode) {
        const parent = textNode.parentElement
        if (!parent || !textNode.textContent?.trim()) {
          return NodeFilter.FILTER_REJECT
        }

        if (parent.closest('script, style, mark[data-doc-search-highlight="true"]')) {
          return NodeFilter.FILTER_REJECT
        }

        const inCode = parent.closest('pre, code, kbd, samp')
        const inHeading = parent.closest('h1, h2, h3, h4, h5, h6')

        if (filter === 'prose' && (inCode || inHeading)) {
          return NodeFilter.FILTER_REJECT
        }

        if (filter === 'code' && !inCode) {
          return NodeFilter.FILTER_REJECT
        }

        if (filter === 'heading' && !inHeading) {
          return NodeFilter.FILTER_REJECT
        }

        return NodeFilter.FILTER_ACCEPT
      },
    })

    let currentNode = walker.nextNode()
    while (currentNode) {
      const textNode = currentNode as Text
      const textValue = textNode.textContent ?? ''
      const matchIndex = textValue.toLowerCase().indexOf(lowerMatch)
      if (matchIndex >= 0) {
        const matchedNode = textNode.splitText(matchIndex)
        matchedNode.splitText(matchLength)

        const mark = document.createElement('mark')
        mark.dataset.docSearchHighlight = 'true'
        mark.className = 'doc-search-highlight'
        mark.textContent = matchedNode.textContent
        matchedNode.parentNode?.replaceChild(mark, matchedNode)
        return mark
      }

      currentNode = walker.nextNode()
    }
  }

  return null
}

function highlightFirstMatch(nodes: Node[], matchText: string) {
  const lowerMatch = matchText.toLowerCase()
  return findAndHighlight(nodes, lowerMatch, matchText.length, 'prose')
    ?? findAndHighlight(nodes, lowerMatch, matchText.length, 'code')
    ?? findAndHighlight(nodes, lowerMatch, matchText.length, 'heading')
}

export default function Docs() {
  const { slug: requestedSlug } = useParams<{ slug: string }>()
  const slug = requestedSlug ?? 'getting-started'
  const navigate = useNavigate()
  const location = useLocation()
  useEffect(() => {
    if (!requestedSlug) navigate(`/docs/getting-started/${location.search}${location.hash}`, { replace: true })
  }, [requestedSlug, navigate, location.search, location.hash])
  const contentRef = useRef<HTMLDivElement>(null)

  const activeDoc = slug ? getDocBySlug(slug) : undefined
  const DocContent = activeDoc?.Component

  useSEO({
    noindex: Boolean(slug && !activeDoc),
    title: activeDoc?.meta.title ? `${activeDoc.meta.title} — Docs` : 'Documentation',
    description: activeDoc?.meta.description ?? DOCS_METADATA.description,
    path: slug ? `/docs/${slug}/` : '/docs/',
  })

  useLayoutEffect(() => {
    const params = new URLSearchParams(location.search)
    const matchText = params.get('match')?.trim()
    const hasHash = Boolean(location.hash.replace(/^#/, ''))

    if (!matchText && !hasHash) {
      forceScrollTop()
    }
  }, [location.hash, location.search, slug])

  useEffect(() => {
    const contentRoot = contentRef.current
    if (!contentRoot) {
      return
    }

    clearSearchHighlights(contentRoot)

    const params = new URLSearchParams(location.search)
    const matchText = params.get('match')?.trim()
    const sectionId = params.get('section')?.trim() || location.hash.replace(/^#/, '')
    if (!matchText) {
      if (sectionId) {
        let firstFrame = 0
        let secondFrame = 0
        firstFrame = requestAnimationFrame(() => {
          secondFrame = requestAnimationFrame(() => {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          })
        })
        return () => {
          cancelAnimationFrame(firstFrame)
          cancelAnimationFrame(secondFrame)
        }
      }
      return
    }

    let firstFrame = 0
    let secondFrame = 0

    const runHighlight = () => {
      const sectionNodes = sectionId ? getSectionNodes(contentRoot, sectionId) : [contentRoot]
      const mark = highlightFirstMatch(sectionNodes, matchText)

      if (mark) {
        mark.scrollIntoView({ behavior: 'smooth', block: 'center' })
        return
      }

      if (sectionId) {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }

    firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(runHighlight)
    })

    return () => {
      cancelAnimationFrame(firstFrame)
      cancelAnimationFrame(secondFrame)
      clearSearchHighlights(contentRoot)
    }
  }, [DocContent, location.hash, location.search])

  if (!activeDoc) return <NotFound />

  const group = docGroups.find((item) => item.slugs.includes(slug ?? ''))
  const outline = activeDoc ? docOutline(activeDoc.content) : []
  const index = orderedDocs.findIndex((doc) => doc.slug === slug)
  const previous = orderedDocs[index - 1]
  const next = orderedDocs[index + 1]
  const navigation = <nav aria-label="Documentation chapters">{docGroups.map((item) => <div className="docs-nav-group" key={item.id}><p>{item.title}</p>{item.entries.map((doc) => <Link key={doc.slug} to={`/docs/${doc.slug}/`} aria-current={slug === doc.slug ? 'page' : undefined}>{docLabels[doc.slug] ?? doc.meta.title}</Link>)}</div>)}</nav>
  const toc = <nav aria-label="On this page">{outline.map((heading) => <Link key={heading.id} to={{ hash: `#${heading.id}`, search: '' }}>{heading.title}</Link>)}</nav>

  return <div className="docs-page"><div className="site-container docs-shell">
    <div className="docs-toolbar"><Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'Docs', path: '/docs/' }, { label: activeDoc.meta.title, path: `/docs/${slug}/` }]} /><DocSearch /></div>
    <>
      <details className="docs-mobile-nav" key={slug}><summary>Browse documentation <FaChevronDown aria-hidden="true" /></summary>{navigation}</details>
      <div className="docs-reader">
        <aside className="docs-sidebar">{navigation}</aside>
        <article className="docs-article" data-doc={slug}>
          <header className="docs-article-header" id="docs-top"><span className="docs-kicker">{group?.title}</span><h1>{activeDoc.meta.title}</h1><p>{activeDoc.meta.description}</p></header>
          {outline.length > 0 && <details className="docs-inline-toc"><summary>On this page <FaChevronDown aria-hidden="true" /></summary>{toc}</details>}
          <div className="doc-prose" ref={contentRef}><DocsProvider>{DocContent && <DocContent />}</DocsProvider></div>
          <div className="docs-article-footer"><a href={`https://github.com/transmute-app/transmute-app.github.io/blob/main/src/content/docs/${slug}.mdx`} target="_blank" rel="noopener noreferrer"><FaGithub aria-hidden="true" /> Edit this page on GitHub <FaArrowRight aria-hidden="true" /></a></div>
          <nav className="docs-pagination" aria-label="Previous and next chapters">
            {previous ? <Link to={`/docs/${previous.slug}/`}><span><FaArrowLeft aria-hidden="true" /> Previous</span><strong>{docLabels[previous.slug] ?? previous.meta.title}</strong></Link> : <span />}
            {next && <Link to={`/docs/${next.slug}/`}><span>Next <FaArrowRight aria-hidden="true" /></span><strong>{docLabels[next.slug] ?? next.meta.title}</strong></Link>}
          </nav>
        </article>
        {outline.length > 0 && <aside className="docs-toc"><p>On this page</p>{toc}<Link className="docs-back-top" to={{ hash: '#docs-top', search: '' }}>Back to top ↑</Link></aside>}
      </div>
    </>
  </div></div>
}
