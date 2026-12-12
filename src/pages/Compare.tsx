import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FaArrowRight, FaCheck, FaCode, FaDocker, FaFileImage, FaFileLines, FaFilm, FaLock, FaSliders } from 'react-icons/fa6'
import { comparisons } from '../content/comparisons'
import ComparisonCards from '../components/ComparisonCards'
import Breadcrumbs from '../components/Breadcrumbs'
import PageHeading from '../components/PageHeading'
import { useSEO } from '../hooks/useSEO'
import NotFound from './NotFound'
import { COMPARE_METADATA } from '../seo'
import '../components/comparisons.css'

function WorkspaceIllustration() {
  return <div className="comparison-workspace" role="img" aria-label="Illustrated conversion workflow: images, documents and video processed on your Transmute instance.">
    <div className="comparison-window-bar"><span><img src="/icons/beaker-red-bg.png" alt="" />transmute.local</span><span className="comparison-status"><i /> Your instance</span></div>
    <div className="comparison-workspace-body"><span className="comparison-eyebrow">Batch conversion</span><strong>A different output for each file.</strong>
      <div className="comparison-file"><span className="comparison-file-icon"><FaFileImage /></span><span>product-photo<span>.png</span></span><FaArrowRight /><b>WEBP</b><FaCheck className="comparison-check" /></div>
      <div className="comparison-file"><span className="comparison-file-icon"><FaFileLines /></span><span>proposal<span>.docx</span></span><FaArrowRight /><b>PDF</b><FaCheck className="comparison-check" /></div>
      <div className="comparison-file"><span className="comparison-file-icon"><FaFilm /></span><span>launch-video<span>.mov</span></span><FaArrowRight /><b>MP4</b><FaCheck className="comparison-check" /></div>
    </div>
    <div className="comparison-workspace-footer"><span><FaCheck /> Convert</span><span><FaCheck /> Compress</span><span><FaCheck /> Automate</span></div>
  </div>
}

function InfrastructureIllustration() {
  return <div className="comparison-infrastructure" role="img" aria-label="Your browser and scripts connect to Transmute running on infrastructure you choose.">
    <div className="comparison-input-flow">
      <div className="comparison-infrastructure-inputs"><span><FaFileLines /> Your files</span><span><FaCode /> Your scripts</span></div>
      <svg className="comparison-connector" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">
        <path d="M23.5 0 V19 Q23.5 25 26.5 25 H73.5 Q76.5 25 76.5 19 V0 M50 25 V48 M48 42 L50 48 L52 42" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
    <div className="comparison-server"><div className="comparison-window-bar"><span><i className="comparison-live-dot" /> Your infrastructure</span><FaLock /></div><div className="comparison-server-center"><img src="/icons/beaker-red-bg.png" alt="" width="72" height="72" /><strong>Transmute</strong><span>Web workspace + REST API</span></div><div className="comparison-server-bottom"><span>CONVERT</span><span>COMPRESS</span><span>AUTOMATE</span></div></div>
    <div className="comparison-control-note"><FaCheck /><span>Files are processed on your instance.</span></div>
  </div>
}

function InstallButton({ label = 'Install Transmute' }: { label?: string }) {
  return <Link to="/docs/getting-started/" className="comparison-button"><FaDocker aria-hidden="true" />{label}<FaArrowRight aria-hidden="true" /></Link>
}

function ClosingCTA() {
  return <section className="comparison-closing"><div><h2>Run Transmute on your server.</h2><p>Install with Docker Compose, create your account, and try it with your own files.</p></div><div className="comparison-closing-actions"><InstallButton label="Install with Docker" /><a href="https://www.pikapods.com/pods?run=transmute" className="comparison-text-link">Prefer managed hosting? Try PikaPods <FaArrowRight aria-hidden="true" /></a><small>Free, open-source software. You choose the hosting.</small></div></section>
}

const features = [
  { name: 'Convert & compress', icon: FaSliders, title: 'Choose settings per file.', text: 'Give each file its own output format and quality, then run the batch. Switch to Compress to reduce file size without changing formats.', image: 'workspace', alt: 'Transmute workspace with Convert and Compress modes and a file upload area.', link: '/conversions/', linkLabel: 'Explore supported formats' },
  { name: 'Keep files organized', icon: FaFileLines, title: 'Reuse files you’ve already uploaded.', text: 'Browse your uploads and outputs, preview a file, or download it again. Set cleanup rules to control how long files stay on the server.', image: 'files', alt: 'Transmute file library with uploaded and converted files.', link: '/docs/settings-reference/', linkLabel: 'Explore the documentation' },
  { name: 'Follow every job', icon: FaCode, title: 'Track jobs in the browser or through the API.', text: 'Follow queued, running and completed jobs. Use an API key to submit conversions from a script and retrieve the results.', image: 'jobs', alt: 'Transmute jobs view showing conversion progress and completed jobs.', link: '/docs/api-reference/', linkLabel: 'Explore the REST API' },
]

function ProductShowcase() {
  const [active, setActive] = useState(0)
  const feature = features[active]
  return <section className="comparison-product" aria-labelledby="workspace-heading"><div className="comparison-section-heading"><div><h2 id="workspace-heading">See how Transmute works.</h2></div><p>Choose a view to inspect the workspace, file library, or job history.</p></div>
    <div className="comparison-product-layout"><div className="comparison-feature-controls" aria-label="Workspace previews">{features.map((item, index) => <button key={item.name} type="button" aria-pressed={active === index} onClick={() => setActive(index)} className={active === index ? 'is-active' : ''}><item.icon aria-hidden="true" /><span>{item.name}</span><FaArrowRight aria-hidden="true" /></button>)}<div className="comparison-feature-description" aria-live="polite"><h3>{feature.title}</h3><p>{feature.text}</p><Link to={feature.link}>{feature.linkLabel}<FaArrowRight aria-hidden="true" /></Link></div></div>
      <figure className="comparison-real-screen"><div className="comparison-window-bar"><span><i className="comparison-live-dot" /> Transmute / {features[active].name}</span><span>YOUR WORKSPACE</span></div><img src={`/screenshots/previews/${feature.image}-1440.webp`}
        srcSet={`/screenshots/previews/${feature.image}-1440.webp 1440w, /screenshots/previews/${feature.image}-2940.webp 2940w`}
        sizes="(max-width: 760px) 100vw, 720px" alt={feature.alt} width="2940" height="1620" loading="lazy" /></figure>
    </div>
  </section>
}

function ComparisonTable({ entry }: { entry: (typeof comparisons)[number] }) {
  return <section id="side-by-side" className="comparison-details" aria-labelledby="comparison-heading">
    <div className="comparison-section-heading">
      <h2 id="comparison-heading">Transmute vs {entry.name}</h2>
    </div>
    <div className="comparison-table-wrap">
      <table className="comparison-table" aria-labelledby="comparison-heading">
        <thead><tr>
          <th scope="col">What matters</th>
          <th scope="col"><span><img src="/icons/beaker-red-bg.png" alt="" width="26" height="26" />Transmute</span></th>
          <th scope="col">{entry.name}</th>
        </tr></thead>
        <tbody>{entry.rows.map(([label, own, other]) =>
          <tr key={label}><th scope="row">{label}</th><td>{own}</td><td>{other}</td></tr>
        )}</tbody>
      </table>
    </div>
    <div className="comparison-proof-links">
      {entry.sources.map(([label, href]) =>
        <a href={href} key={href}>{label} <FaArrowRight aria-hidden="true" /></a>
      )}
    </div>
    <div className="comparison-choice">
      <div><h3>Choose {entry.name} if…</h3><p>{entry.other}</p></div>
      <div><h3>Choose Transmute if…</h3><p>{entry.own}</p></div>
    </div>
    <div className="comparison-trial">
      <h3>Try it with your files</h3>
      <p>{entry.trial}</p>
      {entry.slug !== 'handbrake' && <p>
        For a repeatable test, use our 1920 × 1280 PNG. Transmute took a median of 737 ms to upload, convert to WebP and download on a local Apple M4. This measures Transmute alone.
      </p>}
      <div className="comparison-proof-links">
        <Link to={entry.guide}>{entry.guideLabel} <FaArrowRight aria-hidden="true" /></Link>
        {entry.slug !== 'handbrake' && <Link to="/file-conversion-api/#png-to-webp-benchmark">Sample file and API timings <FaArrowRight aria-hidden="true" /></Link>}
        {['convertx', 'vert'].includes(entry.slug) && <Link to="/guides/transmute-vs-convertx-vs-vert/">Compare MKV to MP4 results <FaArrowRight aria-hidden="true" /></Link>}
        {entry.slug === 'cloudconvert' && <Link to="/guides/self-hosted-cloudconvert-alternative/">Estimate self-hosting costs <FaArrowRight aria-hidden="true" /></Link>}
        {entry.slug === 'convertx' && <Link to="/guides/docker-authentik/">Connect Authentik <FaArrowRight aria-hidden="true" /></Link>}
        {entry.slug === 'handbrake' && <Link to="/docs/nvidia-benchmarks/">Benchmark method and data <FaArrowRight aria-hidden="true" /></Link>}
      </div>
    </div>
  </section>
}

export default function Compare() {
  const { slug } = useParams()
  const comparison = comparisons.find((entry) => entry.slug === slug)
  const showInfrastructure = comparison && ['cloudconvert', 'convertio', 'zamzar', 'vert'].includes(comparison.slug)
  useSEO(comparison ? { ...comparison, path: `/compare/${comparison.slug}/` } : { ...COMPARE_METADATA, noindex: Boolean(slug) })
  if (slug && !comparison) return <NotFound />
  return <div className="comparison-page"><div className="site-container comparison-shell">
    <Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'Compare', path: '/compare/' }, ...(comparison ? [{ label: comparison.name, path: `/compare/${comparison.slug}/` }] : [])]} />
    <section className={`comparison-hero${comparison ? '' : ' comparison-hero--directory'}`}><div>
      <PageHeading eyebrow={comparison ? `Transmute vs ${comparison.name}` : 'Compare file converters'}>{comparison ? <>{comparison.headline} <br /><em>{comparison.accent}</em></> : <>Compare Transmute.<br /><em>See the differences.</em></>}</PageHeading>
      <p>{comparison?.summary ?? 'Compare Transmute with browser tools, desktop apps and hosted services. See where your files go and how each converter handles repeat work.'}</p>
      <div className="comparison-hero-actions">{comparison ? <InstallButton /> : <a href="#choose-your-path" className="comparison-button">Choose a comparison<FaArrowRight aria-hidden="true" /></a>}<a href={comparison ? '#side-by-side' : '#workspace-heading'} className="comparison-text-link">{comparison ? 'Compare the details' : 'View the workspace'}<FaArrowRight aria-hidden="true" /></a></div>
      <div className="comparison-hero-meta"><span><FaCheck /> Free & open source</span><span><FaCheck /> No watermarks</span></div>
    </div><div className="comparison-hero-visual">{showInfrastructure ? <InfrastructureIllustration /> : <WorkspaceIllustration />}</div></section>
    {comparison ? <ComparisonTable entry={comparison} /> : <section id="choose-your-path" className="comparison-paths"><div className="comparison-section-heading"><div><h2>Which converter are you considering?</h2></div><p>Compare hosting, everyday controls, and automation.</p></div><ComparisonCards /></section>}
    <ProductShowcase key={slug} />
    <ClosingCTA />
    {comparison && <div className="comparison-other">
      <Link to="/compare/">All comparisons <FaArrowRight aria-hidden="true" /></Link>
      {comparisons.filter(item => item !== comparison).map(item =>
        <Link key={item.slug} to={`/compare/${item.slug}/`}>Transmute vs {item.name}</Link>
      )}
    </div>}
  </div></div>
}
