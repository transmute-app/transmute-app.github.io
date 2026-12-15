import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { LuArrowLeft, LuArrowRight, LuExternalLink, LuX, LuZoomIn, LuZoomOut } from 'react-icons/lu'
import './screenshots.css'

interface Screenshot {
  file: string
  label: string
  alt: string
}

interface ScreenshotLinkProps {
  shots: Screenshot[]
  index: number
  className: string
  children: ReactNode
}

/** A normal PNG link for new tabs and a native dialog for in-place inspection. */
export default function ScreenshotLink({ shots, index, className, children }: ScreenshotLinkProps) {
  const [current, setCurrent] = useState<number | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const preview = shots[index]
  const shot = current !== null ? shots[current] : null

  useLayoutEffect(() => {
    if (!shot) return
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
    const viewport = stage.current
    if (!viewport) return
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2
    viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2
    if (zoomed) viewport.focus({ preventScroll: true })
  }, [shot, zoomed])

  function move(offset: number) {
    setZoomed(false)
    setCurrent((value) => ((value ?? index) + offset + shots.length) % shots.length)
  }

  return (
    <>
      <a
        href={`/screenshots/${preview.file}`}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        data-screen={preview.file.replace('.png', '')}
        aria-haspopup="dialog"
        aria-label={`Open full-size screenshot: ${preview.label}`}
        onClick={(event) => {
          if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || !dialog.current?.showModal) return
          event.preventDefault()
          setCurrent(index)
        }}
      >
        {children}
      </a>
      <dialog
        ref={dialog}
        className="screenshot-dialog"
        aria-label="Transmute screenshots"
        onClose={() => {
          setCurrent(null)
          setZoomed(false)
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        onKeyDown={(event) => {
          if (zoomed || event.altKey || event.ctrlKey || event.metaKey) return
          if (event.key === 'ArrowRight') move(1)
          if (event.key === 'ArrowLeft') move(-1)
        }}
      >
        {shot && current !== null && (
          <div className="screenshot-frame">
            <div className="screenshot-bar">
              <strong aria-live="polite">{shot.label}</strong>
              <button type="button" aria-label={zoomed ? 'Zoom out' : 'Zoom in'} onClick={() => setZoomed(!zoomed)}>
                {zoomed ? <LuZoomOut aria-hidden="true" /> : <LuZoomIn aria-hidden="true" />}
              </button>
              <a
                href={`/screenshots/${shot.file}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open original image in new tab"
              >
                <LuExternalLink aria-hidden="true" />
              </a>
              <button type="button" aria-label="Close screenshot" onClick={() => dialog.current?.close()}>
                <LuX aria-hidden="true" />
              </button>
            </div>
            <div
              ref={stage}
              className="screenshot-stage"
              role="region"
              aria-label="Screenshot"
              tabIndex={zoomed ? 0 : -1}
              data-zoom={zoomed}
            >
              <img src={`/screenshots/${shot.file}`} alt={shot.alt} width="2940" height="1620" />
            </div>
            <div className="screenshot-bar">
              <button type="button" aria-label="Previous screenshot" onClick={() => move(-1)}>
                <LuArrowLeft aria-hidden="true" />
              </button>
              <span>
                {current + 1} / {shots.length}
              </span>
              <button type="button" aria-label="Next screenshot" onClick={() => move(1)}>
                <LuArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
