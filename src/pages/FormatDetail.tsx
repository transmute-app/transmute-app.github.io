import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FaArrowDown, FaDocker, FaDownload, FaArrowUpRightFromSquare, FaCheck, FaChevronDown } from 'react-icons/fa6'
import { LuArrowRight } from 'react-icons/lu'
import { formatGuides } from '../content/formatGuides'
import { formatCatalog, formatsById, formatSlug, previewFormats, conversionHref } from '../lib/formatCatalog'
import type { CatalogFormat } from '../lib/formatCatalog'
import InstallCTA from '../components/InstallCTA'
import ConversionWorkflow from '../components/ConversionWorkflow'
import FormatIcon from '../components/FormatIcon'
import Breadcrumbs from '../components/Breadcrumbs'
import { formatMetadata } from '../seo'
import { useSEO } from '../hooks/useSEO'
import NotFound from './NotFound'
import { DockerInstallLink } from '../components/InstallLinks'
import '../components/conversions.css'

const SAMPLE_REPO = 'https://github.com/transmute-app/transmute/blob/main/assets/samples'
const SAMPLE_RAW = 'https://raw.githubusercontent.com/transmute-app/transmute/refs/heads/main/assets/samples'
const headings: Record<string, string> = {
  tgs: 'TGS Converter — Create & Convert Telegram Stickers',
  kepub: 'EPUB to KEPUB. And back.',
  sav: 'SPSS SAV to CSV, Excel & JSON',
  dta: 'Stata DTA to CSV, Excel & JSON',
  cbz: 'ZIP to CBZ. CBZ to PDF.',
  blp: 'BLP to PNG texture converter',
}

function ConversionDiagram({ format }: { format: CatalogFormat }) {
  const [exporting, setExporting] = useState(format.outputs.length > 0 || format.extractsOriginal)
  const canSwitch = format.inputs.length > 0 && format.outputs.length > 0
  const options = previewFormats(
    exporting ? format.outputs : format.inputs,
    format.id,
    exporting ? 'outputs' : 'inputs',
  ).slice(0, 3)
  const file = (
    <div className="format-file-tile file-glyph" data-category={format.category}>
      <FormatIcon category={format.category} onPaper />
      <strong>.{format.id}</strong>
      <span>{format.category} file</span>
    </div>
  )
  const choices = (
    <div className="format-preview-options">
      {format.extractsOriginal ? (
        <span>Original file</span>
      ) : (
        options.map((id) => {
          const [from, to] = exporting ? [format.id, id] : [id, format.id]
          return (
            <Link
              key={id}
              to={conversionHref(from, to, format.id)}
              aria-label={`${from.toUpperCase()} to ${to.toUpperCase()} instructions`}
            >
              <span data-category={formatsById.get(id)!.category}>
                <FormatIcon category={formatsById.get(id)!.category} />
              </span>
              {id.toUpperCase()} <LuArrowRight aria-hidden="true" />
            </Link>
          )
        })
      )}
    </div>
  )
  return (
    <div className="format-route-preview" role="group" aria-label={`${format.id.toUpperCase()} conversion overview`}>
      <div className="format-preview-bar">
        <span className="formats-live-dot" /> On your Transmute instance
      </div>
      <div className="format-preview-content">
        {canSwitch ? (
          <div className="format-switch" role="group" aria-label="Conversion direction">
            <button type="button" aria-pressed={exporting} onClick={() => setExporting(true)}>
              From {format.id.toUpperCase()}
            </button>
            <button type="button" aria-pressed={!exporting} onClick={() => setExporting(false)}>
              To {format.id.toUpperCase()}
            </button>
          </div>
        ) : (
          <span className="eyebrow">{exporting ? 'Start with your file' : 'Choose your source file'}</span>
        )}
        <div className="format-path" data-exporting={exporting} data-options={options.length}>
          {exporting ? file : choices}
          <svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true">
            {options.length > 1 && <path d="M0 60C65 60 35 6 100 6" />}
            {options.length !== 2 && <path d="M0 60H100" />}
            {options.length > 1 && <path d="M0 60C65 60 35 114 100 114" />}
          </svg>
          {exporting ? choices : file}
        </div>
        <span className="format-preview-caption">
          {format.extractsOriginal
            ? 'Transmute detects the file type after upload.'
            : 'Select a format for conversion instructions.'}
        </span>
      </div>
      <div className="format-preview-footer">
        <FaCheck aria-hidden="true" /> Self-hosted <span>•</span> No watermarks
      </div>
    </div>
  )
}

function ConversionRoutes({ format, direction }: { format: CatalogFormat; direction: 'from' | 'to' }) {
  const exporting = direction === 'from'
  const ids = previewFormats(exporting ? format.outputs : format.inputs, format.id, exporting ? 'outputs' : 'inputs')
  if (!ids.length) return null
  function renderLink(id: string) {
    const related = formatsById.get(id)!
    return (
      <Link
        to={exporting ? conversionHref(format.id, id) : conversionHref(id, format.id, format.id)}
        key={id}
        aria-label={`${exporting ? format.id.toUpperCase() : id.toUpperCase()} to ${exporting ? id.toUpperCase() : format.id.toUpperCase()} instructions`}
        className="format-route-link"
        title={related.name}
      >
        <span data-category={related.category}>
          <FormatIcon category={related.category} />
        </span>
        <strong>{id.toUpperCase()}</strong>
        <LuArrowRight aria-hidden="true" />
      </Link>
    )
  }
  return (
    <section id={`convert-${direction}`} className="format-direction-panel">
      <div className="format-direction-heading">
        <div>
          <span className="eyebrow">{exporting ? 'Output formats' : 'Input formats'}</span>
          <h3>
            {exporting ? <>Convert {format.id.toUpperCase()} to…</> : <>Create {format.id.toUpperCase()} from…</>}
          </h3>
        </div>
        <span className="format-count">{ids.length}</span>
      </div>
      <div className="format-route-grid">{ids.slice(0, 9).map(renderLink)}</div>
      {ids.length > 9 && (
        <details className="format-more-routes">
          <summary>
            <span className="format-more-label">
              Show {ids.length - 9} more {exporting ? 'output' : 'input'} formats
            </span>
            <span className="format-fewer-label">Show fewer {exporting ? 'output' : 'input'} formats</span>
            <FaChevronDown aria-hidden="true" />
          </summary>
          <div className="format-route-grid">{ids.slice(9).map(renderLink)}</div>
        </details>
      )}
    </section>
  )
}

export default function FormatDetail() {
  const { format: slug } = useParams<{ format: string }>()
  const format = formatCatalog.find((entry) => entry.slug === slug?.toLowerCase())
  useSEO({ ...formatMetadata(format ?? { id: slug ?? '' }), noindex: !format })
  if (!format) return <NotFound />

  const guide = formatGuides[format.id]
  const exporting = format.outputs.length > 0 || format.extractsOriginal
  const intro = format.extractsOriginal
    ? 'Extract the original file from a signed container. The output format depends on the file inside.'
    : (guide?.intro ??
      `Choose a supported ${exporting ? 'output' : 'input'} below to see how to ${exporting ? 'convert' : 'create'} ${format.id.toUpperCase()} files on your Transmute instance.`)
  const hasSample = format.sample_file !== 'None'
  const sampleName = format.sample_file ?? `${format.id}.${format.id}`
  const sampleDownload = `${SAMPLE_RAW}/${encodeURIComponent(sampleName)}`
  const sampleView = `${SAMPLE_REPO}/${encodeURIComponent(sampleName)}`
  const related = (
    guide?.related ??
    previewFormats(exporting ? format.outputs : format.inputs, format.id, exporting ? 'outputs' : 'inputs').slice(0, 4)
  ).filter((id) => formatsById.has(id))
  const steps = guide?.steps ?? []
  const stepLabels = ['Upload your file', 'Choose your format', 'Convert & download']

  return (
    <div className="formats-page">
      <div className="site-container formats-shell">
        <Breadcrumbs
          items={[
            { label: 'Home', path: '/' },
            { label: 'Conversions', path: '/conversions/' },
            { label: format.id.toUpperCase(), path: `/conversions/${format.slug}/` },
          ]}
        />
        <section className="format-detail-hero">
          <div>
            <span className="format-category-label eyebrow" data-category={format.category}>
              <FormatIcon category={format.category} /> {format.category} conversion
            </span>
            <h1>
              {headings[format.id] ?? (
                <>
                  {format.id.toUpperCase()} <em>file converter</em>
                </>
              )}
            </h1>
            <p className="format-full-name">{format.name}</p>
            <p className="format-intro">{intro}</p>
            <div className="format-hero-actions">
              <DockerInstallLink className="primary">
                <FaDocker aria-hidden="true" /> Install Transmute <LuArrowRight aria-hidden="true" />
              </DockerInstallLink>
              <a href="#conversion-options" className="formats-text-link">
                Explore conversions <FaArrowDown aria-hidden="true" />
              </a>
            </div>
            <p className="format-hero-note">Free, open-source software. Convert on your own instance.</p>
          </div>
          <ConversionDiagram key={format.id} format={format} />
        </section>
        <div className="format-facts">
          <div>
            <span>OUTPUT FORMATS</span>
            <strong>{format.extractsOriginal ? 'Detected on upload' : format.outputs.length}</strong>
          </div>
          <div>
            <span>EXTENSIONS</span>
            <strong>{(format.extensions ?? [format.id]).map((extension) => `.${extension}`).join(', ')}</strong>
          </div>
          <div>
            <span>INPUT FORMATS</span>
            <strong>{format.inputs.length}</strong>
          </div>
        </div>
        <ConversionWorkflow format={format} />
        <div id="conversion-options" className="format-conversion-options">
          {format.extractsOriginal ? (
            <div className="formats-section-heading">
              <h2>Extract the original file</h2>
              <p>
                Upload the signed file in Convert mode. Choose the detected format, run the conversion, and download the
                original file. Extraction does not verify the signature.
              </p>
            </div>
          ) : (
            <>
              <div className="formats-section-heading">
                <div>
                  <span className="eyebrow">Find your conversion</span>
                  <h2>{format.id.toUpperCase()} conversion options</h2>
                </div>
                <p>Select an input or output for instructions on that exact conversion.</p>
              </div>
              <div
                className={`format-direction-panels ${format.inputs.length && format.outputs.length ? 'has-both-directions' : ''}`}
              >
                <ConversionRoutes format={format} direction="from" />
                <ConversionRoutes format={format} direction="to" />
              </div>
            </>
          )}
          <p className="format-availability">Available formats depend on the converters installed on your instance.</p>
        </div>
        {steps.length > 0 && (
          <section className="format-how-to">
            <div className="formats-section-heading">
              <div>
                <span className="eyebrow">From upload to download</span>
                <h2>
                  How to {exporting ? 'convert' : 'create'} {format.id.toUpperCase()} files
                </h2>
              </div>
              <DockerInstallLink className="formats-text-link">
                First time? Set up Transmute <LuArrowRight aria-hidden="true" />
              </DockerInstallLink>
            </div>
            <ol>
              {steps.map((step, index) => (
                <li key={step}>
                  <span className="format-step-number">0{index + 1}</span>
                  <h3>{stepLabels[index]}</h3>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </section>
        )}
        {guide && (
          <section className="format-guide">
            <div className="format-guide-intro">
              <h2>{format.id.toUpperCase()} conversion tips</h2>
              <p>Choose an output and understand what changes during conversion.</p>
            </div>
            <div className="format-guide-questions">
              {guide.sections.map((section, index) => (
                <details key={section.title} open={index === 0}>
                  <summary>
                    <h3>{section.title}</h3>
                    <FaChevronDown aria-hidden="true" />
                  </summary>
                  <p>{section.text}</p>
                </details>
              ))}
            </div>
          </section>
        )}
        {hasSample && (
          <section className="format-sample">
            <div className="format-sample-icon" data-category={format.category}>
              <FormatIcon category={format.category} />
            </div>
            <div>
              <h2>Try a sample {format.id.toUpperCase()} file</h2>
              <p>Use a test file to explore the workflow on your instance.</p>
            </div>
            <div className="format-sample-actions">
              <a
                href={sampleDownload}
                download={sampleName}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  fetch(sampleDownload)
                    .then((response) => {
                      if (!response.ok) throw new Error('Sample unavailable')
                      return response.blob()
                    })
                    .then((blob) => {
                      const url = URL.createObjectURL(blob)
                      const link = document.createElement('a')
                      link.href = url
                      link.download = sampleName
                      document.body.appendChild(link)
                      link.click()
                      link.remove()
                      URL.revokeObjectURL(url)
                    })
                    .catch(() => {
                      window.location.href = sampleView
                    })
                }}
              >
                <FaDownload aria-hidden="true" /> Download sample
              </a>
              <a href={sampleView} target="_blank" rel="noopener">
                View on GitHub <FaArrowUpRightFromSquare aria-hidden="true" />
              </a>
            </div>
          </section>
        )}
        {!!related.length && (
          <nav className="format-related" aria-label="Related formats">
            <h2>Related format references</h2>
            <div>
              {related.map((id) => (
                <Link key={id} to={`/conversions/${formatSlug(id)}/`} data-category={formatsById.get(id)!.category}>
                  <FormatIcon category={formatsById.get(id)!.category} />
                  <span>{id.toUpperCase()} converter</span>
                  <LuArrowRight aria-hidden="true" />
                </Link>
              ))}
            </div>
          </nav>
        )}
        <InstallCTA />
      </div>
    </div>
  )
}
