import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FaCheck,
  FaCode,
  FaCopy,
  FaDocker,
  FaGithub,
  FaLock,
  FaPalette,
  FaServer,
  FaYoutube,
} from 'react-icons/fa6'
import {
  LuArrowRight,
  LuMonitor,
  LuZoomIn,
  LuArrowUpRight,
  LuCheck,
  LuCloud,
  LuFolder,
  LuHistory,
  LuUpload,
  LuLayers,
  LuShrink,
  LuSlidersHorizontal,
} from 'react-icons/lu'
import ScreenshotLink from '../components/ScreenshotLink'
import ConversionArt from '../components/ConversionArt'
import { useSEO } from '../hooks/useSEO'
import { HOME_METADATA } from '../seo'
import catalogStats from '../data/catalogStats.json'
import ProductDemo from '../components/demo/ProductDemo'
import FormatIllustration from '../components/FormatIllustration'
import { DockerInstallLink, PikaPodsLink } from '../components/InstallLinks'
import { copyDockerCommands } from '../lib/analytics'
import '../components/home.css'

const previews = [
  {
    icon: LuLayers,
    label: 'Convert a batch',
    file: 'post-conversion.png',
    caption: 'A completed batch with separate outputs, quality settings, and downloads.',
    alt: 'Transmute workspace showing three completed conversions to MP4, APNG and MP3.',
  },
  {
    icon: LuUpload,
    label: 'Add files',
    file: 'workspace.png',
    caption: 'Drop in files or import a URL. Choose Convert or Compress before adding them.',
    alt: 'Transmute workspace with file upload, URL import, and Convert and Compress modes.',
  },
  {
    icon: LuFolder,
    label: 'File library',
    file: 'files.png',
    caption: 'Browse uploads and outputs, preview files, and download them again.',
    alt: 'Transmute file library with uploaded files, output files, and preview and download actions.',
  },
  {
    icon: LuHistory,
    label: 'Job history',
    file: 'jobs.png',
    caption: 'Check progress and return to completed conversion and compression jobs.',
    alt: 'Transmute Jobs page with conversion progress and completed results.',
  },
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

const themeScreenshots = themes.map((theme) => ({
  file: `${theme.name.toLowerCase()}.png`,
  label: `${theme.name} theme`,
  alt: `Transmute with the ${theme.name} ${theme.type.toLowerCase()} theme.`,
}))

const formatSamples = [
  { category: 'Image', label: 'Images', formats: ['png', 'jpeg', 'webp'] },
  { category: 'Video', label: 'Video', formats: ['mp4', 'webm', 'mkv'] },
  { category: 'Audio', label: 'Audio', formats: ['mp3', 'flac', 'wav'] },
  { category: 'Document', label: 'Documents', formats: ['pdf', 'docx', 'txt'] },
  { category: 'Data', label: 'Data', formats: ['csv', 'json', 'xlsx'] },
  { category: 'Model', label: '3D models', formats: ['stl', 'obj', 'glb'] },
] as const

const installCommand =
  'wget "https://raw.githubusercontent.com/transmute-app/transmute/refs/heads/main/docker-compose.yml"\ndocker compose up -d'

function InstallLink({ label = 'Install with Docker' }: { label?: string }) {
  return (
    <DockerInstallLink className="primary">
      <FaDocker aria-hidden="true" />
      {label}
      <LuArrowRight aria-hidden="true" />
    </DockerInstallLink>
  )
}

function CopyInstall() {
  const [status, setStatus] = useState('Copy commands')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try {
      await copyDockerCommands(installCommand)
      setStatus('Copied')
    } catch {
      setStatus('Select the commands to copy')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('Copy commands'), 3000)
  }
  return (
    <button type="button" aria-label={status} onClick={copy}>
      <span aria-hidden="true">{status === 'Copied' ? <FaCheck /> : <FaCopy />}</span>
      <span role="status">{status}</span>
    </button>
  )
}

function ProductPreview() {
  const [active, setActive] = useState(0)
  const { file, alt, caption } = previews[active]
  const image = file.replace('.png', '')
  const fullSize = `/screenshots/${file}`
  return (
    <div className="home-product">
      <div className="home-product-toolbar">
        <div className="home-preview-controls" role="group" aria-label="Product screenshots">
          {previews.map((item, index) => (
            <button
              type="button"
              aria-pressed={active === index}
              aria-controls="home-preview-image"
              key={item.file}
              onClick={() => setActive(index)}
            >
              <item.icon aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </div>
        <span className="home-gallery-label">
          <LuMonitor aria-hidden="true" /> Actual product screenshots
        </span>
      </div>
      <figure>
        {image !== 'workspace' && (
          <div className="home-preview-scroll-note">
            Swipe to explore the screenshot <LuArrowRight aria-hidden="true" />
          </div>
        )}
        <div key={image} className="home-preview-viewport" role="region" aria-label="Product screenshot" tabIndex={0}>
          <ScreenshotLink shots={previews} index={active} className="home-preview-image">
            <img
              id="home-preview-image"
              src={`/screenshots/previews/${image}-1440.webp`}
              srcSet={[1440, 2940].map((width) => `/screenshots/previews/${image}-${width}.webp ${width}w`).join(', ')}
              sizes="(max-width: 760px) 1080px, (max-width: 1355px) 130vw, 1740px"
              alt={alt}
              width="2940"
              height="1620"
              loading="lazy"
            />
          </ScreenshotLink>
        </div>
        <figcaption>
          <span aria-live="polite">{caption}</span>
          <a href={fullSize} target="_blank" rel="noopener noreferrer">
            Full screenshot <LuArrowUpRight aria-hidden="true" />
          </a>
        </figcaption>
      </figure>
    </div>
  )
}

export default function Home() {
  useSEO(HOME_METADATA)
  const [activeTheme, setActiveTheme] = useState(0)
  const theme = themes[activeTheme]

  return (
    <div className="home-page">
      <div className="site-container">
        <section className="home-hero" aria-labelledby="home-heading">
          <div className="home-hero-layout">
            <div className="home-hero-copy">
              <h1 id="home-heading">
                Your self-hosted <em>file converter.</em>
              </h1>
              <p className="home-hero-description">
                Images, documents, video, audio. Convert and compress them in one workspace, on a server you control.{' '}
                <a href="#open-source">Free and open source.</a>
              </p>
              <div className="home-actions">
                <InstallLink />
                <PikaPodsLink
                  className="secondary"
                  aria-label="Host on PikaPods — Managed hosting"
                >
                  <LuCloud aria-hidden="true" />
                  Host on PikaPods
                  <LuArrowUpRight aria-hidden="true" />
                </PikaPodsLink>
              </div>
            </div>
            <ConversionArt />
          </div>
          <div className="home-hero-proof">
            <span>
              <LuCheck aria-hidden="true" /> MIT licensed
            </span>
            <span>
              <LuCheck aria-hidden="true" /> No conversion credits
            </span>
            <span>
              <LuCheck aria-hidden="true" /> No watermarks
            </span>
          </div>
        </section>
        <section className="home-workspace" aria-labelledby="home-workspace-heading" id="workspace-preview">
          <div className="home-tour">
            <div className="home-tour-copy">
              <span className="eyebrow">Inside Transmute</span>
              <h2 id="home-workspace-heading">
                From upload to <em>download.</em>
              </h2>
              <p>Choose formats and run a sample batch. No files are uploaded or converted.</p>
            </div>
            <a
              href="https://www.youtube.com/watch?v=wCa7I_UfpUs"
              target="_blank"
              rel="noopener noreferrer"
              className="home-text-link"
            >
              <FaYoutube aria-hidden="true" /> Watch on YouTube <LuArrowUpRight aria-hidden="true" />
            </a>
          </div>
          <ProductDemo>
            <ProductPreview />
          </ProductDemo>
          <div className="home-capabilities">
            <div>
              <LuLayers aria-hidden="true" />
              <h3>Mix formats in one batch.</h3>
              <p>Choose each file’s output and quality, then run them together.</p>
            </div>
            <div>
              <LuShrink aria-hidden="true" />
              <h3>Keep the format. Reduce the size.</h3>
              <p>Dedicated compression for images, PDFs, audio, video, and GIFs.</p>
            </div>
            <div>
              <LuSlidersHorizontal aria-hidden="true" />
              <h3>Set it once. Use it again.</h3>
              <p>Save your usual formats and quality levels as defaults.</p>
            </div>
          </div>
        </section>

        <section className="home-formats" aria-labelledby="home-formats-heading">
          <div>
            <span className="eyebrow">Supported formats</span>
            <h2 id="home-formats-heading">
              {catalogStats.formats} formats.{' '}
              <span>{catalogStats.conversions.toLocaleString('en-US')} conversion paths.</span>
            </h2>
            <p>From everyday images and documents to video, audio, data, and 3D models.</p>
            <div className="home-format-samples">
              {formatSamples.map((group) => (
                <div key={group.label} data-category={group.category}>
                  <FormatIllustration category={group.category} />
                  <h3>{group.label}</h3>
                  <div className="home-format-links">
                    {group.formats.map((id) => (
                      <Link key={id} to={`/conversions/${id}/`}>
                        {id.toUpperCase()}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <Link to="/conversions/" className="home-text-link">
              Find your format <LuArrowRight aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="home-control" aria-labelledby="home-control-heading">
          <div className="home-automation-copy">
            <span className="eyebrow">
              <FaCode aria-hidden="true" /> REST API
            </span>
            <h2 id="home-control-heading">
              Put repeat jobs
              <br /> on autopilot.
            </h2>
            <p>
              The same conversion engine, without the clicking. Connect your scripts with an API key and make file
              conversion part of your workflow.
            </p>
            <Link to="/file-conversion-api/" className="home-text-link">
              Explore the file conversion API <LuArrowRight aria-hidden="true" />
            </Link>
          </div>
          <div className="home-api">
            <ol className="home-api-flow" aria-label="API conversion workflow">
              <li>
                <span>01</span> Upload
              </li>
              <li>
                <span>02</span> Convert
              </li>
              <li>
                <span>03</span> Download
              </li>
            </ol>
            <div className="home-api-example" aria-label="Example conversion request after uploading a file">
              <div>
                <span>POST</span>
                <code>/api/conversions</code>
                <small>After uploading</small>
              </div>
              <pre tabIndex={0} aria-label="Conversion request">
                <code>
                  {'{\n  '}
                  <span>"id"</span>
                  {': "<uploaded-file-id>",\n  '}
                  <span>"output_format"</span>
                  {': "webp",\n  '}
                  <span>"quality"</span>
                  {': "medium"\n}'}
                </code>
              </pre>
            </div>
            <p className="home-api-note">API key authentication · OpenAPI documentation</p>
          </div>
          <div className="home-team">
            <span className="home-team-icon">
              <FaLock aria-hidden="true" />
            </span>
            <div>
              <h3>Your server. Everyone’s own workspace.</h3>
              <p>
                Give each person their own files, jobs, and preferences. Use local accounts or connect your existing
                OIDC sign-in.
              </p>
            </div>
            <Link to="/docs/oidc/" className="home-text-link">
              Set up sign-in <LuArrowRight aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="home-themes" aria-labelledby="home-themes-heading">
          <div>
            <span className="eyebrow">
              <FaPalette aria-hidden="true" /> Make it yours
            </span>
            <h2 id="home-themes-heading">Dark, light, or your own colors.</h2>
            <p>Eight built-in themes, plus custom themes your administrator can create for everyone.</p>
            <div className="home-theme-controls" role="group" aria-label="Preview a theme">
              {themes.map((item, index) => (
                <button
                  type="button"
                  key={item.name}
                  onClick={() => setActiveTheme(index)}
                  aria-pressed={activeTheme === index}
                  aria-label={`Preview ${item.name} theme`}
                  title={`${item.name} · ${item.type}`}
                >
                  <span style={{ background: item.color }} />
                  <span className="sr-only">{item.name}</span>
                </button>
              ))}
            </div>
            <p className="home-theme-name" aria-live="polite">
              <strong>{theme.name}</strong>
              <span>{theme.type} theme</span>
            </p>
            <Link to="/docs/themes/" className="home-text-link">
              Explore themes <LuArrowRight aria-hidden="true" />
            </Link>
          </div>
          <ScreenshotLink shots={themeScreenshots} index={activeTheme} className="home-theme-image">
            <img
              src={`/screenshots/previews/${theme.name.toLowerCase()}-640.webp`}
              srcSet={[640, 1280]
                .map((width) => `/screenshots/previews/${theme.name.toLowerCase()}-${width}.webp ${width}w`)
                .join(', ')}
              sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1152px) 50vw, 600px"
              alt={themeScreenshots[activeTheme].alt}
              width="2940"
              height="1620"
              loading="lazy"
            />
            <span>
              {theme.name}
              <LuZoomIn aria-hidden="true" />
            </span>
          </ScreenshotLink>
        </section>

        <section className="home-compare" aria-labelledby="home-compare-heading">
          <div>
            <h2 id="home-compare-heading">Considering another converter?</h2>
            <p>Compare hosting, batch controls, sign-in, and automation.</p>
            <Link className="home-all-comparisons" to="/compare/">
              See all comparisons <LuArrowRight aria-hidden="true" />
            </Link>
          </div>
          <div>
            <Link to="/compare/vert/">
              <span>
                Transmute vs <strong>VERT</strong>
              </span>
              <LuArrowRight aria-hidden="true" />
            </Link>
            <Link to="/compare/cloudconvert/">
              <span>
                Transmute vs <strong>CloudConvert</strong>
              </span>
              <LuArrowRight aria-hidden="true" />
            </Link>
            <Link to="/compare/convertx/">
              <span>
                Transmute vs <strong>ConvertX</strong>
              </span>
              <LuArrowRight aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="home-install" id="install" aria-labelledby="home-install-heading">
          <img
            className="home-install-mark"
            src="/icons/beaker-red-bg.png"
            alt=""
            width="76"
            height="76"
            loading="lazy"
          />
          <h2 id="home-install-heading">
            Start with <em>Docker Compose.</em>
          </h2>
          <p>With Docker and Compose installed, run these commands from an empty folder on your server.</p>
          <div className="home-install-code">
            <div className="home-code-bar">
              <span>Terminal</span>
              <CopyInstall />
            </div>
            <pre tabIndex={0} aria-label="Docker Compose installation commands">
              <code>{installCommand}</code>
            </pre>
            <div className="home-install-note">
              <FaServer aria-hidden="true" />
              <span>The Compose file includes persistent storage and exposes port 3313.</span>
            </div>
          </div>
          <p>
            Open <code>http://localhost:3313</code> if Docker is running on this computer. For a remote server, use its
            address with port <code>3313</code> instead. Create your first administrator account to get started.
          </p>
          <div className="home-install-actions">
            <InstallLink label="Full installation guide" />
            <PikaPodsLink className="home-text-link">
              Prefer managed hosting? Use PikaPods <LuArrowRight aria-hidden="true" />
            </PikaPodsLink>
          </div>
        </section>

        <section className="home-open-source" id="open-source" aria-labelledby="home-source-heading">
          <div>
            <h2 id="home-source-heading">
              Inside an open-source <span>file converter</span>
            </h2>
            <p>
              See how Transmute{' '}
              <a
                href="https://github.com/transmute-app/transmute/blob/main/backend/api/routes/files.py"
                target="_blank"
                rel="noopener noreferrer"
              >
                handles uploads
              </a>{' '}
              and{' '}
              <a
                href="https://github.com/transmute-app/transmute/blob/main/backend/converters/pillow_convert.py"
                target="_blank"
                rel="noopener noreferrer"
              >
                converts a PNG to WebP
              </a>{' '}
              on your server.
            </p>
            <p>
              <a
                href="https://github.com/transmute-app/transmute/blob/main/LICENSE"
                target="_blank"
                rel="noopener noreferrer"
              >
                MIT licensed
              </a>
              . Built by{' '}
              <a href="https://github.com/chase-roohms" target="_blank" rel="noopener noreferrer">
                chase-roohms
              </a>{' '}
              and{' '}
              <a
                href="https://github.com/transmute-app/transmute/graphs/contributors"
                target="_blank"
                rel="noopener noreferrer"
              >
                contributors
              </a>
              .
            </p>
          </div>
          <a
            className="secondary"
            href="https://github.com/transmute-app/transmute"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaGithub aria-hidden="true" /> View the source <LuArrowUpRight aria-hidden="true" />
          </a>
        </section>
      </div>
    </div>
  )
}
