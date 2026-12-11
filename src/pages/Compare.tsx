import { Link, useParams } from 'react-router-dom'
import { comparisons } from '../content/comparisons'
import { DocsProvider } from '../components/DocsProvider'
import InstallCTA from '../components/InstallCTA'
import Breadcrumbs from '../components/Breadcrumbs'
import { useSEO } from '../hooks/useSEO'
import NotFound from './NotFound'
import { COMPARE_METADATA } from '../seo'

export default function Compare() {
  const { slug } = useParams()
  const comparison = comparisons.find((entry) => entry.slug === slug)
  const Content = comparison?.Component
  useSEO(comparison ? { ...comparison, path: `/compare/${comparison.slug}/` } : { ...COMPARE_METADATA, noindex: Boolean(slug) })
  if (slug && !comparison) return <NotFound />
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'Compare', path: '/compare/' }, ...(comparison ? [{ label: comparison.slug === 'convertx' ? 'ConvertX' : 'CloudConvert', path: `/compare/${comparison.slug}/` }] : [])]} />
      {Content ? <article className="prose prose-invert prose-headings:text-white prose-a:text-primary max-w-none prose-th:text-left prose-table:text-sm overflow-x-auto"><DocsProvider><Content /></DocsProvider></article> : <>
        <h1 className="text-4xl font-bold mb-4">Compare file converters</h1>
        <p className="text-text-muted mb-8">Choose a converter by hosting, workflow and the files you need to process. These guides explain the tradeoffs and link to each project's documentation.</p>
        <div className="grid gap-4 sm:grid-cols-2">{comparisons.map((entry) => <Link key={entry.slug} to={`/compare/${entry.slug}/`} className="rounded-xl border border-gray-700 p-6 hover:border-primary"><h2 className="text-xl font-semibold mb-3">{entry.title}</h2><p className="text-text-muted">{entry.description}</p></Link>)}</div>
      </>}
      <InstallCTA />
    </div>
  )
}
