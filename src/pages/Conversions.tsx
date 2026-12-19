import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FaDocker } from 'react-icons/fa6'
import { LuArrowRight, LuLayers, LuSearch, LuX } from 'react-icons/lu'
import { useSEO } from '../hooks/useSEO'
import { useHydratedField } from '../hooks/useHydratedField'
import { CONVERSIONS_METADATA } from '../seo'
import { formatCatalog, formatCategories, previewFormats, conversionHref } from '../lib/formatCatalog'
import { searchFormats } from '../lib/formatSearch'
import catalogStats from '../data/catalogStats.json'
import FormatIcon from '../components/FormatIcon'
import Breadcrumbs from '../components/Breadcrumbs'
import PageHeading from '../components/PageHeading'
import InstallCTA from '../components/InstallCTA'
import { DockerInstallLink } from '../components/InstallLinks'
import '../components/conversions.css'

const categories = ['All', ...formatCategories].map((name) => ({
  name,
  label: name === 'All' ? 'All formats' : name,
  count: name === 'All' ? formatCatalog.length : formatCatalog.filter((format) => format.category === name).length,
}))

// Remember a visit while navigating between formats in this tab. Search text
// stays out of the URL, analytics, and persistent storage.
type DirectoryVisit = { search: string; category: string; searchBy: string; scrollY: number; focus?: string }
const visits = new Map<string, DirectoryVisit>()

export default function Conversions() {
  useSEO(CONVERSIONS_METADATA)
  const { key } = useLocation()
  const navigate = useNavigate()
  const [visit] = useState(() => visits.get(key))
  const [search, setSearch] = useState(visit?.search ?? '')
  const [category, setCategory] = useState(visit?.category ?? 'All')
  const [searchBy, setSearchBy] = useState(visit?.searchBy ?? 'format')
  const searchField = useHydratedField<HTMLInputElement>(search, (field) => setSearch(field.value))
  const categoryField = useHydratedField<HTMLSelectElement>(category, (field) => setCategory(field.value))
  const searchByField = useHydratedField<HTMLSelectElement>(searchBy, (field) => setSearchBy(field.value))
  const browser = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    return () => {
      const focus = document.activeElement instanceof HTMLAnchorElement ? document.activeElement.href : undefined
      visits.set(key, { search, category, searchBy, scrollY: window.scrollY, focus })
      if (visits.size > 20) visits.delete(visits.keys().next().value!)
    }
  }, [key, search, category, searchBy])

  useEffect(() => {
    if (!visit) return
    window.scrollTo(0, visit.scrollY)
    if (visit.focus) {
      Array.from(document.links)
        .find((link) => link.href === visit.focus)
        ?.focus({ preventScroll: true })
    }
  }, [visit])

  // Filtering from the sticky toolbar should always reveal the first match.
  function showResults() {
    const region = browser.current
    if (region && region.getBoundingClientRect().top < 0) {
      region.scrollIntoView({ block: 'start' })
    }
  }

  const query = search.trim()
  const {
    results: filtered,
    outputs,
    selection,
  } = useMemo(() => searchFormats(query, category, searchBy), [query, category, searchBy])
  const route = selection && filtered.length ? conversionHref(selection.from.id, selection.to.id) : undefined

  function resetFilters() {
    showResults()
    setSearch('')
    setCategory('All')
    setSearchBy('format')
  }

  return (
    <div className="formats-page">
      <div className="site-container formats-shell">
        <Breadcrumbs
          items={[
            { label: 'Home', path: '/' },
            { label: 'Conversions', path: '/conversions/' },
          ]}
        />
        <section className="formats-directory-hero">
          <div>
            <PageHeading eyebrow="The Transmute format library">
              Supported file conversions. <em>Find your next format.</em>
            </PageHeading>
            <p>
              Transmute’s {catalogStats.converters} converters support{' '}
              {catalogStats.uniquePairs.toLocaleString('en-US')} unique input → output pairs.{' '}
              {catalogStats.multiConverterPairs.toLocaleString('en-US')} pairs work with more than one converter.
            </p>
          </div>
          <div className="formats-directory-intro">
            <div className="formats-stat">
              <strong>{catalogStats.formats}</strong>
              <span>file formats</span>
            </div>
            <div className="formats-stat">
              <strong>{catalogStats.conversions.toLocaleString('en-US')}</strong>
              <span>conversion paths</span>
            </div>
            <DockerInstallLink className="formats-text-link">
              <FaDocker aria-hidden="true" /> Set up your converter <LuArrowRight aria-hidden="true" />
            </DockerInstallLink>
          </div>
        </section>
        <div className="formats-browser" ref={browser}>
          <aside className="formats-categories" aria-label="Filter by file category">
            <h2 id="category-label">Browse by type</h2>
            <select
              ref={categoryField}
              aria-labelledby="category-label"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {categories.map(({ name, label, count }) => (
                <option key={name} value={name}>
                  {label} ({count})
                </option>
              ))}
            </select>
            <div className="formats-category-buttons">
              {categories.map(({ name, label, count }) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={category === name}
                  onClick={() => {
                    showResults()
                    setCategory(name)
                  }}
                  data-category={name}
                >
                  {name === 'All' ? <LuLayers aria-hidden="true" /> : <FormatIcon category={name} />}
                  <span>{label}</span>
                  <small>{count}</small>
                </button>
              ))}
            </div>
            <p className="formats-sidebar-note">
              Conversions run on your instance. This library helps you find the formats to use.
            </p>
          </aside>
          <section className="formats-results" aria-labelledby="formats-results-heading">
            <div className="formats-toolbar">
              <div className="formats-search">
                <LuSearch aria-hidden="true" />
                <label className="sr-only" htmlFor="format-search">
                  Search supported formats
                </label>
                <input
                  ref={searchField}
                  id="format-search"
                  type="search"
                  aria-description="Search for a format or a conversion such as PNG to WebP."
                  placeholder={searchBy === 'format' ? 'PNG to WebP…' : 'PDF, WebP…'}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
                    if (route) navigate(route)
                    else if (filtered.length === 1) navigate(`/conversions/${filtered[0].slug}/`)
                  }}
                  value={search}
                  onChange={(event) => {
                    showResults()
                    setSearch(event.target.value)
                  }}
                />
                <label className="sr-only" htmlFor="format-search-by">
                  Search by
                </label>
                <select
                  ref={searchByField}
                  id="format-search-by"
                  value={searchBy}
                  onChange={(event) => {
                    showResults()
                    setSearchBy(event.target.value)
                  }}
                >
                  <option value="format">File format</option>
                  <option value="output">Output format</option>
                </select>
              </div>
            </div>
            <div className="formats-result-heading">
              <h2 id="formats-results-heading">{category === 'All' ? 'All file formats' : `${category} formats`}</h2>
              <span role="status">
                {filtered.length}{' '}
                {query || category !== 'All' ? (filtered.length === 1 ? 'match' : 'matches') : 'formats'}
              </span>
            </div>
            {(query || category !== 'All') && (
              <div className="formats-active-filter">
                <span>{query ? `${searchBy === 'output' ? 'Converts to' : 'Matching'} “${query}”` : category}</span>
                <button type="button" onClick={resetFilters}>
                  Clear filters <LuX aria-hidden="true" />
                </button>
              </div>
            )}
            {route && selection ? (
              <Link className="formats-direct" to={route}>
                <span className="file-glyph" data-category={selection.from.category}>
                  <FormatIcon category={selection.from.category} onPaper />
                </span>
                <div>
                  <h3>
                    {selection.from.id.toUpperCase()} to {selection.to.id.toUpperCase()}
                  </h3>
                  <span>
                    {selection.from.name} → {selection.to.name}
                  </span>
                </div>
                <span>
                  View instructions <LuArrowRight aria-hidden="true" />
                </span>
              </Link>
            ) : filtered.length ? (
              <div className="formats-grid">
                {filtered.map((format) => {
                  const candidates = previewFormats(format.outputs, format.id)
                  const shown = (outputs ? candidates.filter((id) => outputs.has(id)) : candidates).slice(0, 4)
                  return (
                    <article className="format-card" key={format.id} data-category={format.category}>
                      <Link className="format-card-main" to={`/conversions/${format.slug}/`}>
                        <span className="format-card-icon file-glyph">
                          <FormatIcon category={format.category} onPaper />
                        </span>
                        <div>
                          <h3>
                            {format.id.toUpperCase()}
                            <span> converter</span>
                          </h3>
                          <p>{format.name}</p>
                        </div>
                        <LuArrowRight aria-hidden="true" />
                      </Link>
                      {format.extractsOriginal ? (
                        <div className="format-card-outputs">
                          <span>Extract the original file</span>
                          <div>
                            <Link to={`/conversions/${format.slug}/#conversion-options`}>
                              View instructions <LuArrowRight aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      ) : (
                        <div className="format-card-outputs">
                          <span>{format.outputs.length ? 'Convert to' : 'Available as output'}</span>
                          <div>
                            {shown.map((id) => (
                              <Link
                                key={id}
                                to={conversionHref(format.id, id)}
                                aria-label={`${format.id.toUpperCase()} to ${id.toUpperCase()} instructions`}
                                className={outputs ? 'is-match' : ''}
                              >
                                {id.toUpperCase()}
                              </Link>
                            ))}
                            <Link
                              to={`/conversions/${format.slug}/#${format.outputs.length ? 'convert-from' : 'convert-to'}`}
                              aria-label={`${format.outputs.length > shown.length ? `+${format.outputs.length - shown.length} more` : 'View options'} — ${format.id.toUpperCase()} conversion options`}
                            >
                              {format.outputs.length > shown.length
                                ? `+${format.outputs.length - shown.length} more`
                                : 'View options'}{' '}
                              <LuArrowRight aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            ) : (
              <div className="formats-empty">
                <LuSearch aria-hidden="true" />
                {selection && !selection.from.outputs.includes(selection.to.id) ? (
                  <>
                    <h3>
                      No direct conversion from {selection.from.id.toUpperCase()} to {selection.to.id.toUpperCase()}.
                    </h3>
                    <p>
                      Explore the options for{' '}
                      <Link to={`/conversions/${selection.from.slug}/`}>{selection.from.id.toUpperCase()}</Link> or{' '}
                      <Link to={`/conversions/${selection.to.slug}/`}>{selection.to.id.toUpperCase()}</Link>.
                    </p>
                  </>
                ) : (
                  <>
                    <h3>No formats found.</h3>
                    <p>Try a file extension like PNG or a name like Excel, or clear the category filter.</p>
                  </>
                )}
                <button type="button" onClick={resetFilters}>
                  Show all formats <LuArrowRight aria-hidden="true" />
                </button>
              </div>
            )}
          </section>
        </div>
        <InstallCTA />
      </div>
    </div>
  )
}
