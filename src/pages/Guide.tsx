import { useEffect, type ComponentType } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FaDownload, FaTerminal } from 'react-icons/fa6'
import { LuArrowRight } from 'react-icons/lu'
import Breadcrumbs from '../components/Breadcrumbs'
import { DocsProvider } from '../components/DocsProvider'
import InstallCTA from '../components/InstallCTA'
import PageHeading from '../components/PageHeading'
import { comparisons } from '../content/comparisons'
import guides from '../content/guides/metadata.json'
import { useSEO } from '../hooks/useSEO'
import '../components/guides.css'

const articles = import.meta.glob<ComponentType>('../content/guides/*.mdx', { eager: true, import: 'default' })

export default function Guide({ guide }: { guide: (typeof guides)[number] }) {
  const { hash } = useLocation()
  const { path } = guide
  const Article = articles[`../content/guides/${guide.article}.mdx`]
  const comparison = comparisons.find((entry) => entry.slug === guide.compare)!
  useSEO(guide)
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [path, hash])

  return (
    <div className="comparison-page">
      <div className="site-container comparison-shell">
        <Breadcrumbs
          items={[
            { label: 'Home', path: '/' },
            { label: guide.label, path },
          ]}
        />
        <section className="comparison-hero guide-hero">
          <div>
            <PageHeading eyebrow={guide.eyebrow}>
              {guide.heading} <br />
              <em>{guide.accent}</em>
            </PageHeading>
            <p>{guide.intro}</p>
            <div className="comparison-hero-actions">
              <a
                href={guide.download ?? '#instructions'}
                download={guide.download ? true : undefined}
                className="primary"
              >
                {guide.action}
                {guide.download ? <FaDownload aria-hidden="true" /> : <LuArrowRight aria-hidden="true" />}
              </a>
              <Link to={guide.related} className="comparison-text-link">
                {guide.relatedLabel} <LuArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
          <figure className="guide-preview">
            <figcaption>
              <FaTerminal aria-hidden="true" />
              {guide.example}
            </figcaption>
            <ol>
              {guide.steps.map(([step, value], index) => (
                <li key={step}>
                  <span>0{index + 1}</span>
                  <strong>{step}</strong>
                  <code>{value}</code>
                </li>
              ))}
            </ol>
          </figure>
        </section>
        <div className="guide-body" id="instructions">
          <article className="doc-prose" key={path}>
            <DocsProvider>
              <Article />
            </DocsProvider>
          </article>
          <nav aria-label="More guides" className="guide-related">
            <h2 className="eyebrow">More guides</h2>
            {guides
              .filter((entry) => entry.path !== path)
              .map((entry) => (
                <Link key={entry.path} to={entry.path}>
                  {entry.label}
                  <LuArrowRight aria-hidden="true" />
                </Link>
              ))}
            <Link to={`/compare/${comparison.slug}/`}>
              Transmute vs {comparison.name}
              <LuArrowRight aria-hidden="true" />
            </Link>
          </nav>
        </div>
        <InstallCTA />
      </div>
    </div>
  )
}
