import React, { useState, useEffect, useRef, type ReactNode, type ComponentPropsWithoutRef } from 'react'
import { Link } from 'react-router-dom'
import { MDXProvider } from '@mdx-js/react'
import { FaCheck, FaCopy, FaLink } from 'react-icons/fa6'
import UploadLimitChart from './UploadLimitChart'
import { PresetChart, OutputChart } from './VideoBenchmarks'
import { copyDockerCommands } from '../lib/analytics'
import { slugifyHeading } from '../lib/docsText'

function extractText(node: ReactNode): string {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (!node) return ''
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (React.isValidElement<{ children?: ReactNode }>(node)) return extractText(node.props.children)
  return ''
}

// Mark only initial setup snippets in MDX. Updates and troubleshooting also use Docker.
const DockerInstallContext = React.createContext(false)

function DockerInstall({ children }: { children: ReactNode }) {
  return <DockerInstallContext.Provider value={true}>{children}</DockerInstallContext.Provider>
}

function CopyButton({ text }: { text: string }) {
  const isInstall = React.useContext(DockerInstallContext)
  const [status, setStatus] = useState('Copy')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try {
      if (isInstall) await copyDockerCommands(text)
      else await navigator.clipboard.writeText(text)
      setStatus('Copied')
    } catch {
      setStatus('Select to copy')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('Copy'), 2500)
  }
  return <button type="button" onClick={copy} aria-label="Copy code"><span aria-hidden="true">{status === 'Copied' ? <FaCheck /> : <FaCopy />}</span><span role="status">{status}</span></button>
}

function Pre({ children, ...props }: ComponentPropsWithoutRef<'pre'>) {
  const child = React.Children.toArray(children).find((node) => React.isValidElement(node))
  const language = React.isValidElement<{ className?: string }>(child) ? child.props.className?.match(/language-([^\s]+)/)?.[1] : undefined
  const label = language === 'bash' || language === 'sh' ? 'Terminal' : language || 'Code'
  return <div className="doc-code"><div className="doc-code-bar"><span>{label}</span><CopyButton text={extractText(children).trimEnd()} /></div><pre tabIndex={0} aria-label={`${label} code`} {...props}>{children}</pre></div>
}

function createHeading(level: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6') {
  return function Heading({ children, id, ...props }: ComponentPropsWithoutRef<'h1'>) {
    const headingId = id ?? slugifyHeading(extractText(children))
    // The page header owns the H1. Keep the original MDX anchor for existing links.
    if (level === 'h1') return <span id={headingId} className="doc-title-anchor" />
    const Tag = level
    return <Tag id={headingId} {...props}>{children}<Link to={{ hash: `#${headingId}`, search: '' }} className="doc-heading-link" aria-label={`Link to ${extractText(children)}`}><FaLink aria-hidden="true" /></Link></Tag>
  }
}

function Anchor({ href, children, ...props }: ComponentPropsWithoutRef<'a'>) {
  if (href?.startsWith('/') && !href.startsWith('//') && !props.download) return <Link to={href} {...props}>{children}</Link>
  return <a href={href} {...(/^https?:\/\//.test(href ?? '') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...props}>{children}</a>
}

function Table({ children, ...props }: ComponentPropsWithoutRef<'table'>) {
  return <div className="doc-table" tabIndex={0} role="group" aria-label="Reference table, scroll horizontally for more columns"><table {...props}>{children}</table></div>
}

function DocImage({ alt, ...props }: ComponentPropsWithoutRef<'img'>) {
  return <img alt={alt ?? ''} loading="lazy" decoding="async" {...props} />
}

const mdxComponents = {
  DockerInstall, PresetChart, OutputChart, UploadLimitChart,
  pre: Pre, a: Anchor, table: Table, img: DocImage,
  h1: createHeading('h1'), h2: createHeading('h2'), h3: createHeading('h3'),
  h4: createHeading('h4'), h5: createHeading('h5'), h6: createHeading('h6'),
}

export function DocsProvider({ children }: { children: ReactNode }) {
  return <MDXProvider components={mdxComponents}>{children}</MDXProvider>
}
