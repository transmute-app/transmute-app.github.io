import { useEffect, useRef, useSyncExternalStore } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FaDocker, FaXmark } from 'react-icons/fa6'
import { LuArrowLeftRight, LuArrowRight } from 'react-icons/lu'
import { conversionHref, selectedConversion, type CatalogFormat } from '../lib/formatCatalog'
import FormatIcon from './FormatIcon'
import { DockerInstallLink } from './InstallLinks'

const subscribe = () => () => {}

function conversionNotes(from: CatalogFormat, to: CatalogFormat) {
  const notes: string[] = []
  if (to.id === 'tgs')
    notes.push(
      'TGS export is experimental. Use simple shapes and flat colors. Keep animations and video clips to three seconds or less.',
    )
  if (from.id === 'tgs' && to.id === 'mp4')
    notes.push('TGS to MP4 requires FFmpeg on your Transmute instance. The Docker image includes it.')
  if (from.id === 'png' && ['jpg', 'jpeg'].includes(to.id))
    notes.push(
      'JPEG cannot keep transparency. Transmute puts transparent pixels on a white background; check the edges of logos and cutouts.',
    )
  if (from.category === 'Image' && ['webp', 'avif'].includes(to.id))
    notes.push(
      `${to.id.toUpperCase()} supports transparency and quality settings. Start with medium quality, then compare file size and fine detail with the original.`,
    )
  if (from.category === 'Video' && to.category === 'Audio')
    notes.push('This exports audio only. The input needs an audio track; the downloaded result will have no picture.')
  if (from.category === 'Video' && ['gif', 'webp', 'apng'].includes(to.id))
    notes.push('The animation will have no sound. Check its duration, motion and file size before sharing it.')
  if (from.category === 'Video' && to.category === 'Video')
    notes.push(
      'Expect a video conversion, not a guaranteed lossless container swap. Check playback and audio sync in the app that will receive the file.',
    )
  if (from.category === 'Ebook' && to.id === 'pdf')
    notes.push(
      'PDF uses fixed pages. Check page breaks, illustrations and the table of contents; EPUB is usually a better fit when readers need adjustable text.',
    )
  if (from.category === 'Ebook' && to.id === 'epub')
    notes.push(
      'Check chapter navigation, footnotes and images in your ebook reader. EPUB lets the reader reflow text and change its size.',
    )
  if (from.id === 'pdf' && to.category === 'Ebook')
    notes.push(
      'A fixed PDF layout can produce awkward reading order or line breaks in a reflowable ebook. Review the result on your reader.',
    )
  if (to.id === 'kepub')
    notes.push(
      'Keep the .kepub.epub suffix on the downloaded book when transferring it to Kobo. Check chapter navigation on the reader.',
    )
  if (['sav', 'dta'].includes(from.id))
    notes.push(
      'This exports the data table, not the entire statistical project. Preserve the source and verify labels, missing values and column types.',
    )
  if (from.category === 'Data' && ['csv', 'tsv'].includes(to.id))
    notes.push(
      'A text table does not retain the source schema. Set import types explicitly for dates and identifiers, then compare row counts and missing values.',
    )
  if (from.category === 'Data' && to.id === 'xlsx')
    notes.push(
      'Check that the dataset fits a spreadsheet. Large tables can exceed worksheet or server-memory limits; verify dates and numeric identifiers after opening the workbook.',
    )
  return notes.slice(0, 2)
}

export default function ConversionWorkflow({ format }: { format: CatalogFormat }) {
  const location = useLocation()
  // Static hosts serve the same HTML for query variants. Use the server snapshot
  // for hydration, then read the selected pair from the shareable URL.
  const search = useSyncExternalStore(
    subscribe,
    () => location.search,
    () => '',
  )
  const pair = selectedConversion(format, search)
  const hasSelection = new URLSearchParams(search).has('from') || new URLSearchParams(search).has('to')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (!hasSelection && ['#conversion-options', '#convert-from', '#convert-to'].includes(location.hash)) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'instant' })
      return
    }
    if (!hasSelection || location.hash !== '#conversion-workflow') return
    heading.current?.focus({ preventScroll: true })
    document.getElementById('conversion-workflow')?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [search, hasSelection, location.hash, format.id])
  if (!hasSelection) return null

  if (!pair)
    return (
      <section id="conversion-workflow" className="conversion-workflow conversion-workflow-empty">
        <h2 ref={heading} tabIndex={-1}>
          Choose a supported conversion
        </h2>
        <p>That input/output pair isn’t listed for this format. Choose one of the available directions below.</p>
        <Link to={`/conversions/${format.slug}/#conversion-options`}>
          View supported conversions <LuArrowRight aria-hidden="true" />
        </Link>
      </section>
    )

  const { from, to } = pair
  const notes = conversionNotes(from, to)
  return (
    <section id="conversion-workflow" className="conversion-workflow" aria-labelledby="conversion-workflow-heading">
      <div className="conversion-workflow-heading">
        <div>
          <span className="eyebrow">Selected conversion</span>
          <h2 id="conversion-workflow-heading" tabIndex={-1} ref={heading}>
            {from.id.toUpperCase()} to {to.id.toUpperCase()}
          </h2>
        </div>
        <Link
          className="conversion-workflow-close"
          to={`/conversions/${format.slug}/#conversion-options`}
          aria-label="Clear selected conversion"
        >
          <FaXmark aria-hidden="true" />
        </Link>
      </div>
      <div className="conversion-workflow-body">
        <div>
          <div className="conversion-pair">
            <span data-category={from.category}>
              <FormatIcon category={from.category} />
              <strong>{from.id.toUpperCase()}</strong>
            </span>
            {to.outputs.includes(from.id) ? (
              <Link
                to={conversionHref(to.id, from.id, format.id)}
                className="conversion-reverse"
                aria-label={`Reverse conversion to ${to.id.toUpperCase()} to ${from.id.toUpperCase()}`}
                title="Reverse conversion"
              >
                <LuArrowLeftRight aria-hidden="true" />
              </Link>
            ) : (
              <LuArrowRight aria-hidden="true" />
            )}
            <span data-category={to.category}>
              <FormatIcon category={to.category} />
              <strong>{to.id.toUpperCase()}</strong>
            </span>
          </div>
          {notes.map((note) => (
            <p className="conversion-pair-note" key={note}>
              {note}
            </p>
          ))}
          <p className="conversion-pair-context">
            Run this conversion in your own Transmute instance. Available options depend on its installed converters.
          </p>
        </div>
        <div className="conversion-workflow-steps">
          <h3>In your Transmute workspace</h3>
          <ol>
            <li>
              Choose <strong>Convert</strong> and upload your <strong>{from.id.toUpperCase()}</strong> file.
            </li>
            <li>
              Select <strong>{to.id.toUpperCase()}</strong> as its output. If quality options appear, choose the level
              you need.
            </li>
            <li>
              Run the conversion and download the <strong>{to.id.toUpperCase()}</strong> result from the completed job.
            </li>
          </ol>
          <div className="conversion-workflow-actions">
            <DockerInstallLink className="primary">
              <FaDocker aria-hidden="true" /> Install Transmute
            </DockerInstallLink>
            <Link to="/docs/converting-files/" className="formats-text-link">
              Workspace guide <LuArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
