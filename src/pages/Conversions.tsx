import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaArrowRight, FaDocker, FaMagnifyingGlass, FaXmark, FaLayerGroup } from 'react-icons/fa6'
import { useSEO } from '../hooks/useSEO'
import { CONVERSIONS_METADATA } from '../seo'
import { formatCatalog, formatsById, formatCategories, matchesFormat, previewFormats, conversionHref } from '../lib/formatCatalog'
import catalogStats from '../data/catalogStats.json'
import FormatIcon from '../components/FormatIcon'
import Breadcrumbs from '../components/Breadcrumbs'
import PageHeading from '../components/PageHeading'
import InstallCTA from '../components/InstallCTA'
import '../components/conversions.css'

export default function Conversions() {
  useSEO(CONVERSIONS_METADATA)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [searchBy, setSearchBy] = useState('format')
  const query = search.trim()
  const filtered = useMemo(() => formatCatalog.filter((format) => {
    if (category !== 'All' && format.category !== category) return false
    if (!query) return true
    return searchBy === 'format' ? matchesFormat(format, query) : format.outputs.some((id) => matchesFormat(formatsById.get(id)!, query))
  }).sort((a, b) => {
    const exact = query.toLowerCase().replace(/^\./, '')
    return Number(b.id === exact) - Number(a.id === exact)
  }), [query, category, searchBy])

  function resetFilters() {
    setSearch('')
    setCategory('All')
    setSearchBy('format')
  }

  return <div className="formats-page"><div className="site-container formats-shell">
    <Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'Conversions', path: '/conversions/' }]} />
    <section className="formats-directory-hero">
      <div>
        <PageHeading eyebrow="The Transmute format library">Supported file conversions.<br /><em>Find your next format.</em></PageHeading>
        <p>Transmute’s {catalogStats.converters} converters support {catalogStats.uniquePairs.toLocaleString('en-US')} unique input → output pairs. {catalogStats.multiConverterPairs.toLocaleString('en-US')} pairs work with more than one converter.</p>
      </div>
      <div className="formats-directory-intro">
        <div className="formats-stat"><strong>{catalogStats.formats}</strong><span>file formats</span></div>
        <div className="formats-stat"><strong>{catalogStats.conversions.toLocaleString('en-US')}</strong><span>conversion paths</span></div>
        <Link to="/docs/getting-started/" className="formats-text-link"><FaDocker aria-hidden="true" /> Set up your converter <FaArrowRight aria-hidden="true" /></Link>
      </div>
    </section>
    <div className="formats-browser">
      <aside className="formats-categories" aria-label="Filter by file category"><h2>Browse by type</h2><div className="formats-category-buttons">
        {['All', ...formatCategories].map((item) => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} data-category={item}>
          {item === 'All' ? <FaLayerGroup aria-hidden="true" /> : <FormatIcon category={item} />}<span>{item === 'All' ? 'All formats' : item}</span><small>{item === 'All' ? formatCatalog.length : formatCatalog.filter((format) => format.category === item).length}</small>
        </button>)}
      </div><p className="formats-sidebar-note">Conversions run on your instance. This library helps you find the formats to use.</p></aside>
      <section className="formats-results" aria-labelledby="formats-results-heading">
        <div className="formats-search"><FaMagnifyingGlass aria-hidden="true" /><label className="sr-only" htmlFor="format-search">Search supported formats</label><input id="format-search" type="search" placeholder={searchBy === 'format' ? 'Try PNG, MP4, Excel…' : 'Find inputs that convert to PDF…'} value={search} onChange={(event) => setSearch(event.target.value)} /><label className="sr-only" htmlFor="format-search-by">Search by</label><select id="format-search-by" value={searchBy} onChange={(event) => setSearchBy(event.target.value)}><option value="format">File format</option><option value="output">Output format</option></select></div>
        <div className="formats-result-heading"><h2 id="formats-results-heading">{category === 'All' ? 'All file formats' : `${category} formats`}</h2><span role="status">{filtered.length} {query || category !== 'All' ? 'matches' : 'formats'}</span></div>
        {(query || category !== 'All') && <div className="formats-active-filter"><span>{query ? `${searchBy === 'output' ? 'Converts to' : 'Matching'} “${query}”` : category}</span><button type="button" onClick={resetFilters}>Clear filters <FaXmark aria-hidden="true" /></button></div>}
        {filtered.length ? <div className="formats-grid">{filtered.map((format) => {
          const candidates = previewFormats(format.outputs, format.id)
          const shown = (searchBy === 'output' && query ? candidates.filter((id) => matchesFormat(formatsById.get(id)!, query)) : candidates).slice(0, 4)
          return <article className="format-card" key={format.id} data-category={format.category}>
            <Link className="format-card-main" to={`/conversions/${format.slug}/`}><span className="format-card-icon"><FormatIcon category={format.category} /></span><span><h3>{format.id.toUpperCase()}<span> converter</span></h3><p>{format.name}</p></span><FaArrowRight aria-hidden="true" /></Link>
            {format.extractsOriginal ? <div className="format-card-outputs">
              <span>Extract the original file</span>
              <div><a href={`/conversions/${format.slug}/#conversion-options`}>View instructions <FaArrowRight aria-hidden="true" /></a></div>
            </div> : <div className="format-card-outputs"><span>{format.outputs.length ? 'Convert to' : 'Available as output'}</span><div>{shown.map((id) => <Link key={id} to={conversionHref(format.id, id)} aria-label={`${format.id.toUpperCase()} to ${id.toUpperCase()} instructions`} className={query && searchBy === 'output' ? 'is-match' : ''}>{id.toUpperCase()}</Link>)}<a href={`/conversions/${format.slug}/#${format.outputs.length ? 'convert-from' : 'convert-to'}`} aria-label={`${format.outputs.length > shown.length ? `+${format.outputs.length - shown.length} more` : 'View options'} — ${format.id.toUpperCase()} conversion options`}>{format.outputs.length > shown.length ? `+${format.outputs.length - shown.length} more` : 'View options'} <FaArrowRight aria-hidden="true" /></a></div></div>}
          </article>
        })}</div> : <div className="formats-empty"><FaMagnifyingGlass aria-hidden="true" /><h3>No formats found.</h3><p>Try a file extension like PNG or a name like Excel, or clear the category filter.</p><button type="button" onClick={resetFilters}>Show all formats <FaArrowRight aria-hidden="true" /></button></div>}
      </section>
    </div>
    <InstallCTA />
  </div></div>
}
