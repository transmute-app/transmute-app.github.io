import { useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { FaArrowRight, FaDownload } from 'react-icons/fa6'
import { formatGuides } from '../content/formatGuides'
import InstallCTA from '../components/InstallCTA'
import Breadcrumbs from '../components/Breadcrumbs'
import { formatMetadata } from '../seo'
import { useSEO } from '../hooks/useSEO'
import { buildCategoryMetadata, getCategory } from '../lib/categories'

import { conversions, mediaTypes } from '../lib/conversionData'

const SAMPLES_BASE_URL =
  'https://github.com/transmute-app/transmute/blob/main/assets/samples'
const SAMPLES_RAW_URL =
  'https://raw.githubusercontent.com/transmute-app/transmute/refs/heads/main/assets/samples'

/** Convert a format id (e.g. "pdf/a") to a URL-safe slug ("pdf-a"). */
function toSlug(id: string) { return id.replace(/\//g, '-') }

/** Convert a URL slug ("pdf-a") back to the canonical format id ("pdf/a"). */
function fromSlug(slug: string) { return slug.replace(/-/g, '/') }

export default function FormatDetail() {
  const { format } = useParams<{ format: string }>()
  const urlSlug = format?.toLowerCase() ?? ''

  // Try exact match on the slug first, then try converting hyphens to slashes
  const formatId = useMemo(() => {
    const exact = mediaTypes.find((mt) => mt.id?.toLowerCase() === urlSlug)
    if (exact) return urlSlug
    const slashed = fromSlug(urlSlug)
    const found = mediaTypes.find((mt) => mt.id?.toLowerCase() === slashed)
    if (found) return slashed
    // Also check conversions for the slash variant
    const inConversions = conversions.some(
      (c) => c.input_format.toLowerCase() === slashed || c.output_format.toLowerCase() === slashed,
    )
    if (inConversions) return slashed
    return urlSlug
  }, [urlSlug])

  const mediaType = useMemo(
    () => mediaTypes.find((mt) => mt.id?.toLowerCase() === formatId),
    [formatId],
  )

  const isHidden = mediaType?.hide === true

  const categoryMetadata = useMemo(
    () => buildCategoryMetadata(mediaTypes),
    [],
  )

  const hiddenIds = useMemo(() => {
    const set = new Set<string>()
    for (const mt of mediaTypes) {
      if (mt.hide && mt.id) set.add(mt.id.toLowerCase())
    }
    return set
  }, [])

  const outputFormats = useMemo(() => {
    const set = new Set<string>()
    for (const c of conversions) {
      if (c.input_format.toLowerCase() === formatId) set.add(c.output_format)
    }
    return Array.from(set).sort()
  }, [formatId])

  const inputFormats = useMemo(() => {
    const set = new Set<string>()
    for (const c of conversions) {
      if (c.output_format.toLowerCase() === formatId) set.add(c.input_format)
    }
    return Array.from(set).sort()
  }, [formatId])

  const fullName = mediaType?.full_name ?? formatId.toUpperCase()
  const description = mediaType?.description
  const classification = mediaType?.classification

  const guide = formatGuides[formatId]
  useSEO({ ...formatMetadata(mediaType ?? { id: formatId }), noindex: isHidden || !mediaType })

  const hasSampleFile = mediaType?.sample_file !== 'None'
  const sampleFileName = mediaType?.sample_file ?? `${formatId}.${formatId}`
  const sampleViewUrl = `${SAMPLES_BASE_URL}/${sampleFileName}`
  const sampleDownloadUrl = `${SAMPLES_RAW_URL}/${sampleFileName}`
  const category = getCategory(categoryMetadata.formatToCategory, formatId)
  const style = categoryMetadata.categoryStyles.get(category) ?? categoryMetadata.OTHER_CATEGORY_STYLE

  const hasConversions = outputFormats.length > 0 || inputFormats.length > 0

  if (isHidden || (!mediaType && !hasConversions)) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center py-28">
          <p className="text-white text-xl font-semibold mb-2">Format not found</p>
          <p className="text-text-muted mb-6">
            No information available for "{formatId}".
          </p>
          <Link
            to="/conversions/"
            className="text-primary hover:text-primary/80 transition-colors"
          >
            &larr; Browse all conversions
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'Conversions', path: '/conversions/' }, { label: formatId.toUpperCase(), path: `/conversions/${toSlug(formatId)}/` }]} />
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-4 mb-4 flex-wrap">
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            {guide ? guide.title : `${formatId.toUpperCase()} file converter`}
          </h1>
          {classification && (
            <span
              className={`text-sm font-medium px-3 py-1 rounded-full border ${style.badge}`}
            >
              <span className={`inline-block h-2 w-2 rounded-full mr-2 ${style.dot}`} />
              {category}
            </span>
          )}
        </div>
        {fullName && fullName !== formatId.toUpperCase() && (
          <p className="text-xl text-text-muted mb-3">{fullName}</p>
        )}
        {(guide?.intro || description) && (
          <p className="text-text-muted leading-relaxed max-w-3xl">{guide?.intro ?? description}</p>
        )}

        {/* Extensions & aliases */}
        {mediaType && (
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {mediaType.extensions && mediaType.extensions.length > 0 && (
              <div>
                <span className="text-text-muted">Extensions: </span>
                <span className="text-white font-mono">
                  {mediaType.extensions.map((e) => `.${e}`).join(', ')}
                </span>
              </div>
            )}
            {mediaType.aliases && mediaType.aliases.filter((a) => a.toLowerCase() !== formatId).length > 0 && (
              <div>
                <span className="text-text-muted">Also known as: </span>
                <span className="text-white">
                  {mediaType.aliases.filter((a) => a.toLowerCase() !== formatId).join(', ')}
                </span>
              </div>
            )}
          </div>
        )}

      </div>

      <InstallCTA />
      {guide && <section className="mb-10">
        <h2 className="text-2xl font-semibold mb-4">How to convert {formatId.toUpperCase()} files</h2>
        <ol className="list-decimal pl-6 space-y-3 text-text-muted">{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        <div className="mt-8 space-y-8">{guide.sections.map((section) => <section key={section.title}>
          <h2 className="text-xl font-semibold mb-3">{section.title}</h2>
          <p className="text-text-muted leading-relaxed">{section.text}</p>
        </section>)}</div>
      </section>}
      <p className="text-sm text-text-muted mb-6">The lists below describe conversion directions from the published compatibility snapshot. Your instance’s output selector is authoritative for its installed converters.</p>
      {/* Convert FROM this format */}
      {outputFormats.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <FaArrowRight className="h-4 w-4 text-text-muted" />
            Convert .{formatId} to…
            <span className="text-text-muted font-normal text-sm">
              ({outputFormats.length} format{outputFormats.length !== 1 && 's'})
            </span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {outputFormats.map((fmt) => {
              const fmtCategory = getCategory(categoryMetadata.formatToCategory, fmt)
              const fmtStyle = categoryMetadata.categoryStyles.get(fmtCategory) ?? categoryMetadata.OTHER_CATEGORY_STYLE
              const isHiddenFmt = hiddenIds.has(fmt.toLowerCase())
              return isHiddenFmt ? (
                <span
                  key={fmt}
                  className={`font-mono text-sm px-3 py-1.5 rounded-lg border ${fmtStyle.badge}`}
                >
                  .{fmt}
                </span>
              ) : (
                <Link
                  key={fmt}
                  to={`/conversions/${toSlug(fmt.toLowerCase())}/`}
                  className={`font-mono text-sm px-3 py-1.5 rounded-lg border transition-colors hover:scale-105 ${fmtStyle.badge}`}
                >
                  .{fmt}
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Convert TO this format */}
      {inputFormats.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <FaArrowRight className="h-4 w-4 text-text-muted rotate-180" />
            Convert to .{formatId} from…
            <span className="text-text-muted font-normal text-sm">
              ({inputFormats.length} format{inputFormats.length !== 1 && 's'})
            </span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {inputFormats.map((fmt) => {
              const fmtCategory = getCategory(categoryMetadata.formatToCategory, fmt)
              const fmtStyle = categoryMetadata.categoryStyles.get(fmtCategory) ?? categoryMetadata.OTHER_CATEGORY_STYLE
              const isHiddenFmt = hiddenIds.has(fmt.toLowerCase())
              return isHiddenFmt ? (
                <span
                  key={fmt}
                  className={`font-mono text-sm px-3 py-1.5 rounded-lg border ${fmtStyle.badge}`}
                >
                  .{fmt}
                </span>
              ) : (
                <Link
                  key={fmt}
                  to={`/conversions/${toSlug(fmt.toLowerCase())}/`}
                  className={`font-mono text-sm px-3 py-1.5 rounded-lg border transition-colors hover:scale-105 ${fmtStyle.badge}`}
                >
                  .{fmt}
                </Link>
              )
            })}
          </div>
        </section>
      )}
        {/* Sample file download */}
        {hasSampleFile && (
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={sampleDownloadUrl}
            download={sampleFileName}
            onClick={(event) => {
              event.preventDefault()
              fetch(sampleDownloadUrl)
                .then((r) => { if (!r.ok) throw new Error('Sample unavailable'); return r.blob() })
                .then((blob) => {
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = sampleFileName
                  document.body.appendChild(a)
                  a.click()
                  a.remove()
                  URL.revokeObjectURL(url)
                })
                .catch(() => { window.location.href = sampleViewUrl })
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 transition-colors text-sm font-medium cursor-pointer"
          >
            <FaDownload className="h-3.5 w-3.5" />
            Download sample .{formatId} file
          </a>
          <a
            href={sampleViewUrl}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-text-muted border border-gray-700/50 hover:text-white hover:bg-surface-light/60 transition-colors text-sm font-medium"
          >
            View on GitHub
          </a>
        </div>
        )}

      {guide && <nav aria-label="Related formats" className="border-t border-gray-700 pt-6 mt-8">
        <h2 className="text-lg font-semibold mb-3">Related formats</h2>
        <div className="flex flex-wrap gap-4">{guide.related.map((id) => (
          <Link key={id} to={`/conversions/${toSlug(id)}/`} className="text-primary hover:underline">{id.toUpperCase()} conversion guide</Link>
        ))}</div>
      </nav>}
    </div>
  )
}
