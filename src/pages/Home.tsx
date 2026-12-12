import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaArrowRight, FaArrowUpRightFromSquare, FaCheck, FaChevronDown, FaCode, FaCopy, FaDocker, FaGithub, FaLock, FaPalette, FaRightLeft, FaServer, FaSliders, FaYoutube } from 'react-icons/fa6'
import { useSEO } from '../hooks/useSEO'
import { HOME_METADATA } from '../seo'
import catalogStats from '../data/catalogStats.json'
import FormatIcon from '../components/FormatIcon'
import '../components/home.css'

const previews = [
  { label: 'Convert a batch', file: 'post-conversion.png', caption: 'A completed batch with separate outputs, quality settings, and downloads.', alt: 'Transmute workspace showing three completed conversions to MP4, APNG and MP3.' },
  { label: 'Add files', file: 'workspace.png', caption: 'Drop in files or import a URL. Choose Convert or Compress before adding them.', alt: 'Transmute workspace with file upload, URL import, and Convert and Compress modes.' },
  { label: 'File library', file: 'files.png', caption: 'Browse uploads and outputs, preview files, and download them again.', alt: 'Transmute file library with uploaded files, output files, and preview and download actions.' },
  { label: 'Job history', file: 'jobs.png', caption: 'Check progress and return to completed conversion and compression jobs.', alt: 'Transmute Jobs page with conversion progress and completed results.' },
]

const themes = [
  { name: 'Rubedo', type: 'Dark', color: '#ef4444' },
  { name: 'Citrinitas', type: 'Dark', color: '#fbbf24' },
  { name: 'Viriditas', type: 'Dark', color: '#16a34a' },
  { name: 'Nigredo', type: 'Dark', color: '#7c3aed' },
  { name: 'Albedo', type: 'Light', color: '#cbd5e1' },
  { name: 'Aurora', type: 'Light', color: '#ea580c' },
  { name: 'Caelum', type: 'Light', color: '#0284c7' },
  { name: 'Argentum', type: 'Light', color: '#8b7aa8' },
]

const installCommand = 'wget "https://raw.githubusercontent.com/transmute-app/transmute/refs/heads/main/docker-compose.yml"\ndocker compose up -d'

function InstallLink({ label = 'Install with Docker' }: { label?: string }) {
  return <Link to="/docs/getting-started/" className="home-button"><FaDocker aria-hidden="true" />{label}<FaArrowRight aria-hidden="true" /></Link>
}

function CopyInstall() {
  const [status, setStatus] = useState('Copy commands')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(installCommand)
      setStatus('Copied')
    } catch {
      setStatus('Select the commands to copy')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('Copy commands'), 3000)
  }
  return <button type="button" aria-label={status} onClick={copy}><span aria-hidden="true">{status === 'Copied' ? <FaCheck /> : <FaCopy />}</span><span role="status">{status}</span></button>
}

const sampleFiles = [
  { name: 'photo', extension: 'png', category: 'Image', outputs: ['webp', 'jpeg', 'avif'] },
  { name: 'report', extension: 'docx', category: 'Document', outputs: ['pdf', 'html', 'txt'] },
  { name: 'clip', extension: 'mov', category: 'Video', outputs: ['mp4', 'webm', 'gif'] },
]

function BatchPreview() {
  const [outputs, setOutputs] = useState(sampleFiles.map((file) => file.outputs[0]))
  return <div className="home-batch-scene">
    <div className="home-batch">
      <div className="home-batch-bar">
        <span><img src="/icons/beaker-red-bg.png" width="26" height="26" alt="" /> Transmute</span>
        <span className="home-instance"><i /> Your instance</span>
      </div>
      <div className="home-batch-body">
        <div className="home-batch-title"><span>Example batch</span><span>3 files</span></div>
        <div className="home-batch-columns" aria-hidden="true"><span>Input file</span><span>Output format</span></div>
        {sampleFiles.map((file, index) => <div className="home-batch-file" key={file.name} data-category={file.category}>
          <span className="home-batch-icon"><FormatIcon category={file.category} /></span>
          <span className="home-batch-filename">{file.name}<span>.{file.extension}</span></span>
          <FaArrowRight className="home-batch-arrow" aria-hidden="true" />
          <span className="home-batch-select"><select aria-label={`Output format for ${file.name}.${file.extension}`} value={outputs[index]} onChange={(event) => setOutputs((current) => current.map((value, position) => position === index ? event.target.value : value))}>
            {file.outputs.map((format) => <option key={format} value={format}>{format.toUpperCase()}</option>)}
          </select><FaChevronDown aria-hidden="true" /></span>
        </div>)}
        <div className="home-batch-result" aria-live="polite"><FaRightLeft aria-hidden="true" /><span>{sampleFiles.map((file, index) => `${file.name}.${outputs[index]}`).join(' · ')}</span></div>
      </div>
      <div className="home-batch-footer"><span><FaSliders aria-hidden="true" /> A format for each file</span><a href="#workspace-preview">See the app <FaArrowRight aria-hidden="true" /></a></div>
    </div>
    <p className="home-batch-caption">Different files. Different outputs. One batch.</p>
  </div>
}

export default function Home() {
  useSEO(HOME_METADATA)
  const [activePreview, setActivePreview] = useState(0)
  const [activeTheme, setActiveTheme] = useState(0)
  const preview = previews[activePreview]
  const theme = themes[activeTheme]

  return <div className="home-page"><div className="site-container">
    <section className="home-hero" aria-labelledby="home-heading">
      <div className="home-hero-layout">
        <div className="home-hero-copy">
          <span className="home-eyebrow">Open source · Self-hosted</span>
          <h1 id="home-heading">Your self-hosted <em>file converter.</em></h1>
          <p className="home-hero-description">Images, documents, video, audio. Convert and compress them in one workspace, on a server you control.</p>
          <div className="home-actions"><InstallLink /><a className="home-secondary-button" href="https://www.pikapods.com/pods?run=transmute"><FaServer aria-hidden="true" /><span>Host on PikaPods<small>Managed hosting</small></span></a></div>
          <div className="home-hero-proof"><span><FaCheck aria-hidden="true" /> No conversion credits</span><span><FaCheck aria-hidden="true" /> No watermarks</span></div>
        </div>
        <BatchPreview />
      </div>
      <div className="home-capabilities">
        <div><FaRightLeft aria-hidden="true" /><h2>Mix formats in one batch.</h2><p>Choose each file’s output and quality, then run them together.</p></div>
        <div><FaSliders aria-hidden="true" /><h2>Keep the format. Reduce the size.</h2><p>Dedicated compression for images, PDFs, audio, video, and GIFs.</p></div>
        <div><FaCheck aria-hidden="true" /><h2>Set it once. Use it again.</h2><p>Save your usual formats and quality levels as defaults.</p></div>
      </div>
    </section>

    <section className="home-workspace" aria-labelledby="home-workspace-heading" id="workspace-preview">
      <div className="home-section-heading"><div><span className="home-eyebrow">Inside Transmute</span><h2 id="home-workspace-heading">From upload to download.</h2></div><a href="https://www.youtube.com/watch?v=wCa7I_UfpUs" target="_blank" rel="noopener noreferrer" className="home-text-link"><FaYoutube aria-hidden="true" /> Watch the demo <FaArrowUpRightFromSquare aria-hidden="true" /></a></div>
      <div className="home-product">
        <div className="home-product-toolbar"><div className="home-preview-controls" role="group" aria-label="Product screenshots">{previews.map((item, index) => <button type="button" aria-pressed={activePreview === index} aria-controls="home-preview-image" key={item.file} onClick={() => setActivePreview(index)}>{item.label}</button>)}</div><span className="home-gallery-label">Actual product screenshots</span></div>
        <figure>{activePreview === 0 && <div className="home-preview-scroll-note">Swipe to explore the screenshot <FaArrowRight aria-hidden="true" /></div>}<div className="home-preview-viewport" tabIndex={activePreview === 0 ? 0 : undefined} role="region" aria-label="Product screenshot"><a className={`home-preview-image${activePreview === 0 ? ' home-preview-image--batch' : ''}`} href={`/screenshots/${preview.file}`} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size screenshot: ${preview.label}`}><img id="home-preview-image" src={`/screenshots/previews/${preview.file.replace('.png', '')}-1440.webp`} srcSet={[1440, 2940].map((width) => `/screenshots/previews/${preview.file.replace('.png', '')}-${width}.webp ${width}w`).join(', ')} sizes={activePreview === 0 ? '(max-width: 760px) 1080px, (max-width: 1152px) calc(150vw - 96px), 1632px' : '(max-width: 640px) calc(100vw - 32px), (max-width: 1024px) calc(100vw - 48px), (max-width: 1152px) calc(100vw - 64px), 1088px'} alt={preview.alt} width="2940" height="1620" loading="lazy" /></a></div><figcaption><span aria-live="polite">{preview.caption}</span><span>Screenshot <FaArrowUpRightFromSquare aria-hidden="true" /></span></figcaption></figure>
      </div>

    </section>

    <section className="home-formats" aria-labelledby="home-formats-heading"><div><span className="home-eyebrow">Supported formats</span><h2 id="home-formats-heading">{catalogStats.formats} formats. <br />{catalogStats.conversions.toLocaleString('en-US')} conversion paths.</h2><p>From everyday images and documents to video, audio, data, and 3D models.</p><Link to="/conversions/" className="home-text-link">Find your format <FaArrowRight aria-hidden="true" /></Link></div><div className="home-format-samples">{[
      { category: 'Image', label: 'Images', formats: ['png', 'jpeg', 'webp'] },
      { category: 'Video', label: 'Video', formats: ['mp4', 'webm', 'mkv'] },
      { category: 'Audio', label: 'Audio', formats: ['mp3', 'flac', 'wav'] },
      { category: 'Document', label: 'Documents', formats: ['pdf', 'docx', 'txt'] },
      { category: 'Data', label: 'Data', formats: ['csv', 'json', 'xlsx'] },
      { category: 'Model', label: '3D models', formats: ['stl', 'obj', 'glb'] },
    ].map((group) => <div key={group.label} data-category={group.category}><FormatIcon category={group.category} /><div><h3>{group.label}</h3><div>{group.formats.map((id) => <Link key={id} to={`/conversions/${id}/`}>{id.toUpperCase()}</Link>)}</div></div></div>)}</div></section>

    <section className="flex flex-wrap items-center gap-x-7 gap-y-4 border-b border-white/[.08] py-8" aria-labelledby="home-benchmark">
      <span className="text-4xl font-bold tracking-tight text-[#86d6bd]">3.75×</span>
      <div>
        <h2 id="home-benchmark" className="font-semibold">MKV to MP4 on a GeForce RTX 2060</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-[#a0b2ca]">A 46.6-second clip at Medium took 1.09 s with NVIDIA acceleration and 4.08 s on a Ryzen 7 5700G.</p>
      </div>
      <Link to="/docs/nvidia-benchmarks/" className="home-text-link lg:ml-auto">Video benchmarks <FaArrowRight aria-hidden="true" /></Link>
    </section>

    <section className="home-control" aria-labelledby="home-control-heading">
      <div className="home-automation-copy">
        <span className="home-eyebrow"><FaCode aria-hidden="true" /> REST API</span>
        <h2 id="home-control-heading">Put repeat jobs<br /> on autopilot.</h2>
        <p>The same conversion engine, without the clicking. Connect your scripts with an API key and make file conversion part of your workflow.</p>
        <Link to="/docs/api-reference/" className="home-text-link">Explore the API <FaArrowRight aria-hidden="true" /></Link>
      </div>
      <div className="home-api">
        <ol className="home-api-flow" aria-label="API conversion workflow"><li><span>01</span> Upload</li><li><span>02</span> Convert</li><li><span>03</span> Download</li></ol>
        <div className="home-api-example" aria-label="Example conversion request after uploading a file"><div><span>POST</span><code>/api/conversions</code><small>After uploading</small></div><pre><code>{'{\n  '}<span>"id"</span>{': "<uploaded-file-id>",\n  '}<span>"output_format"</span>{': "webp",\n  '}<span>"quality"</span>{': "medium"\n}'}</code></pre></div>
        <p className="home-api-note">API key authentication · OpenAPI documentation</p>
      </div>
      <div className="home-team"><span className="home-team-icon"><FaLock aria-hidden="true" /></span><div><h3>Your server. Everyone’s own workspace.</h3><p>Give each person their own files, jobs, and preferences. Use local accounts or connect your existing OIDC sign-in.</p></div><Link to="/docs/oidc/" className="home-text-link">Set up sign-in <FaArrowRight aria-hidden="true" /></Link></div>
    </section>

    <section className="home-themes" aria-labelledby="home-themes-heading"><div><span className="home-eyebrow"><FaPalette aria-hidden="true" /> Make it yours</span><h2 id="home-themes-heading">Dark, light, or your own colors.</h2><p>Eight built-in themes, plus custom themes your administrator can create for everyone.</p><div className="home-theme-controls" role="group" aria-label="Preview a theme">{themes.map((item, index) => <button type="button" key={item.name} onClick={() => setActiveTheme(index)} aria-pressed={activeTheme === index} aria-label={`Preview ${item.name} theme`} title={`${item.name} · ${item.type}`}><span style={{ background: item.color }} /><span className="sr-only">{item.name}</span></button>)}</div><p className="home-theme-name" aria-live="polite"><strong>{theme.name}</strong><span>{theme.type} theme</span></p><Link to="/docs/themes/" className="home-text-link">Explore themes <FaArrowRight aria-hidden="true" /></Link></div><a className="home-theme-image" href={`/screenshots/${theme.name.toLowerCase()}.png`} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size ${theme.name} theme screenshot`}><img src={`/screenshots/previews/${theme.name.toLowerCase()}-640.webp`} srcSet={[640, 1280].map((width) => `/screenshots/previews/${theme.name.toLowerCase()}-${width}.webp ${width}w`).join(', ')} sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1152px) 50vw, 600px" alt={`Transmute with the ${theme.name} ${theme.type.toLowerCase()} theme.`} width="2940" height="1620" loading="lazy" /><span>{theme.name}<FaArrowUpRightFromSquare aria-hidden="true" /></span></a></section>

    <section className="home-compare" aria-labelledby="home-compare-heading"><div><h2 id="home-compare-heading">Considering another converter?</h2><p>Compare hosting, batch controls, sign-in, and automation.</p></div><div><Link to="/compare/cloudconvert/"><span>Transmute vs <strong>CloudConvert</strong></span><FaArrowRight aria-hidden="true" /></Link><Link to="/compare/convertx/"><span>Transmute vs <strong>ConvertX</strong></span><FaArrowRight aria-hidden="true" /></Link></div></section>

    <section className="home-install" id="install" aria-labelledby="home-install-heading"><div><span className="home-feature-icon"><FaDocker aria-hidden="true" /></span><h2 id="home-install-heading">Start with Docker Compose.</h2><p>With Docker and Compose installed, run these commands from an empty folder on your server.</p><p>Open <code>http://localhost:3313</code> if Docker is running on this computer. For a remote server, use its address with port <code>3313</code> instead. Create your first administrator account to get started.</p><InstallLink label="Full installation guide" /><a href="https://www.pikapods.com/pods?run=transmute" className="home-text-link">Prefer managed hosting? Use PikaPods <FaArrowRight aria-hidden="true" /></a></div><div className="home-install-code"><div className="home-code-bar"><span>Terminal</span><CopyInstall /></div><pre tabIndex={0} aria-label="Docker Compose installation commands"><code>{installCommand}</code></pre><div className="home-install-note"><FaServer aria-hidden="true" /><span>The Compose file includes persistent storage and exposes port 3313.</span></div></div></section>

    <div className="home-open-source"><p>MIT licensed. Built by <a href="https://github.com/chase-roohms" target="_blank" rel="noopener noreferrer">chase-roohms</a> and <a href="https://github.com/transmute-app/transmute/graphs/contributors" target="_blank" rel="noopener noreferrer">contributors</a>.</p><a href="https://github.com/transmute-app/transmute" target="_blank" rel="noopener noreferrer"><FaGithub aria-hidden="true" /> View the source <FaArrowRight aria-hidden="true" /></a></div>
  </div></div>
}
