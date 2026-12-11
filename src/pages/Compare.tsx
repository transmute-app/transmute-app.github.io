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
  { name: 'Convert & compress', icon: FaSliders, title: 'Choose settings per file.', text: 'Give each file its own output format and quality, then run the batch. Switch to Compress to reduce file size without changing formats.', image: 'workspace.png', alt: 'Transmute workspace with Convert and Compress modes and a file upload area.', link: '/conversions/', linkLabel: 'Explore supported formats' },
  { name: 'Keep files organized', icon: FaFileLines, title: 'Reuse files you’ve already uploaded.', text: 'Browse your uploads and outputs, preview a file, or download it again. Set cleanup rules to control how long files stay on the server.', image: 'files.png', alt: 'Transmute file library with uploaded and converted files.', link: '/docs/settings-reference/', linkLabel: 'Explore the documentation' },
  { name: 'Follow every job', icon: FaCode, title: 'Track jobs in the browser or through the API.', text: 'Follow queued, running and completed jobs. Use an API key to submit conversions from a script and retrieve the results.', image: 'jobs.png', alt: 'Transmute jobs view showing conversion progress and completed jobs.', link: '/docs/api-reference/', linkLabel: 'Explore the REST API' },
]

function ProductShowcase() {
  const [active, setActive] = useState(0)
  const feature = features[active]
  return <section className="comparison-product" aria-labelledby="workspace-heading"><div className="comparison-section-heading"><div><h2 id="workspace-heading">See how Transmute works.</h2></div><p>Choose a view to inspect the workspace, file library, or job history.</p></div>
    <div className="comparison-product-layout"><div className="comparison-feature-controls" aria-label="Workspace previews">{features.map((item, index) => <button key={item.name} type="button" aria-pressed={active === index} onClick={() => setActive(index)} className={active === index ? 'is-active' : ''}><item.icon aria-hidden="true" /><span>{item.name}</span><FaArrowRight aria-hidden="true" /></button>)}<div className="comparison-feature-description" aria-live="polite"><h3>{feature.title}</h3><p>{feature.text}</p><Link to={feature.link}>{feature.linkLabel}<FaArrowRight aria-hidden="true" /></Link></div></div>
      <figure className="comparison-real-screen"><div className="comparison-window-bar"><span><i className="comparison-live-dot" /> Transmute / {features[active].name}</span><span>YOUR WORKSPACE</span></div><img src={`/screenshots/${feature.image}`} alt={feature.alt} width="2940" height="1620" loading="lazy" /></figure>
    </div>
  </section>
}

const cloudRows = [
  ['Where files are processed', 'Your own instance, on a host you choose', 'CloudConvert’s hosted infrastructure'],
  ['Conversion costs', 'No per-conversion software fees', 'Free allowance, then conversion credits'],
  ['Automation', 'REST API on your instance', 'Hosted conversion API'],
  ['Deployment', 'Docker or managed hosting with PikaPods', 'Hosted service managed by the provider'],
  ['Source code', 'Open source, MIT licensed', 'Hosted service'],
]
const convertxRows = [
  ['Batch output selection', 'Set an output format and quality for each file; run the batch together', 'Choose a target format and converter for the selected files'],
  ['Automation', 'REST API with API keys and an OpenAPI reference', 'Cookie-authenticated HTTP routes with a typed Eden client'],
  ['Sign-in', 'Local accounts and built-in OIDC single sign-on', 'Local accounts with email and password'],
  ['Files and history', 'File library, previews, conversion and compression jobs', 'Conversion results and history'],
  ['Hosting', 'Docker or managed hosting with PikaPods', 'Self-hosted with Docker'],
  ['License', 'MIT', 'AGPL-3.0'],
]

function ComparisonTable({ cloud }: { cloud: boolean }) {
  const name = cloud ? 'CloudConvert' : 'ConvertX'
  return <section id="side-by-side" className="comparison-details" aria-labelledby="comparison-heading"><div className="comparison-section-heading"><div><h2 id="comparison-heading">Transmute vs {name}</h2></div><p>{cloud ? 'Run recurring conversions on your infrastructure, with a web interface and an API that use the same instance.' : 'Set individual outputs in a mixed batch, authenticate scripts with API keys, and connect your existing OIDC provider.'}</p></div>
    <div className="comparison-table-wrap"><table className="comparison-table"><thead><tr><th scope="col">What matters</th><th scope="col"><span><img src="/icons/beaker-red-bg.png" alt="" width="26" height="26" />Transmute</span></th><th scope="col">{name}</th></tr></thead><tbody>{(cloud ? cloudRows : convertxRows).map(([label, own, other]) => <tr key={label}><th scope="row">{label}</th><td>{own}</td><td>{other}</td></tr>)}</tbody></table></div>
    {!cloud && <div className="comparison-proof-links"><Link to="/docs/converting-files/#work-with-a-batch">Batch conversion guide <FaArrowRight aria-hidden="true" /></Link><Link to="/docs/api-reference/">Explore the REST API <FaArrowRight aria-hidden="true" /></Link><Link to="/docs/oidc/">Connect single sign-on <FaArrowRight aria-hidden="true" /></Link></div>}
    {cloud && <p className="comparison-table-note">You provide the compute and storage; hosting costs and resource limits depend on your setup.</p>}
  </section>
}

export default function Compare() {
  const { slug } = useParams()
  const comparison = comparisons.find((entry) => entry.slug === slug)
  const cloud = slug === 'cloudconvert'
  useSEO(comparison ? { ...comparison, path: `/compare/${comparison.slug}/` } : { ...COMPARE_METADATA, noindex: Boolean(slug) })
  if (slug && !comparison) return <NotFound />
  return <div className="comparison-page"><div className="site-container comparison-shell">
    <Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'Compare', path: '/compare/' }, ...(comparison ? [{ label: comparison.name, path: `/compare/${comparison.slug}/` }] : [])]} />
    <section className={`comparison-hero${comparison ? '' : ' comparison-hero--directory'}`}><div>
      <PageHeading eyebrow={comparison ? `Transmute vs ${comparison.name}` : 'Compare file converters'}>{comparison ? (cloud ? <>Leave conversion<br /><em>credits behind.</em></> : <>Different formats.<br /><em>One batch.</em></>) : <>Compare Transmute.<br /><em>See the differences.</em></>}</PageHeading>
      <p>{comparison ? (cloud ? 'Convert as often as your server can handle, without buying conversion credits. Use the browser workspace or REST API; your instance processes the files.' : 'Set each file’s output format and quality before running a batch. Transmute also gives you a dedicated compression mode, API keys for scripts, and built-in OIDC sign-in.') : 'Convert, compress and automate in one workspace. Open source. Self-hosted. A web interface for everyday tasks and a REST API for the jobs you repeat.'}</p>
      <div className="comparison-hero-actions">{comparison ? <InstallButton /> : <a href="#choose-your-path" className="comparison-button">Choose a comparison<FaArrowRight aria-hidden="true" /></a>}<a href={comparison ? '#side-by-side' : '#workspace-heading'} className="comparison-text-link">{comparison ? 'Compare the details' : 'View the workspace'}<FaArrowRight aria-hidden="true" /></a></div>
      <div className="comparison-hero-meta"><span><FaCheck /> Free & open source</span><span><FaCheck /> No watermarks</span></div>
    </div><div className="comparison-hero-visual">{cloud ? <InfrastructureIllustration /> : <WorkspaceIllustration />}</div></section>
    {comparison ? <ComparisonTable cloud={cloud} /> : <section id="choose-your-path" className="comparison-paths"><div className="comparison-section-heading"><div><h2>Which converter are you considering?</h2></div><p>Compare hosting, everyday controls, and automation.</p></div><ComparisonCards /></section>}
    <ProductShowcase />
    <ClosingCTA />
    {comparison && <div className="comparison-other"><span>Explore another comparison</span><Link to={`/compare/${cloud ? 'convertx' : 'cloudconvert'}/`}>Transmute vs {cloud ? 'ConvertX' : 'CloudConvert'}<FaArrowRight aria-hidden="true" /></Link></div>}
  </div></div>
}
