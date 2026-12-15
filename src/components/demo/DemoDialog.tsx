import { useEffect, useRef, useState } from 'react'
import { FaDownload } from 'react-icons/fa'
import { LuX } from 'react-icons/lu'
import FormatIcon from '../FormatIcon'
import { DemoSelect, Options, type DemoRow } from './DemoTable'
import { samples, filename, fileSize, defaults, levels, type Mode, type Preferences, type Sample } from './samples'

export type DialogContent =
  | { type: 'preview'; row: DemoRow }
  | { type: 'samples'; selected: Sample[]; mode: Mode; apply: (files: Sample[]) => void }
  | { type: 'settings'; current: Preferences; save: (value: Preferences) => void }

function SamplePreview({ row }: { row: DemoRow }) {
  const [unavailable, setUnavailable] = useState(false)
  const { sample, job } = row
  const source = `/demo/${sample.preview}`
  return (
    <>
      <div className="demo-media">
        {sample.category === 'Image' && (
          <img
            src={job?.url ?? source}
            alt="Birds over a forested valley at sunset"
            onError={() => setUnavailable(true)}
          />
        )}
        {sample.category === 'Video' && (
          <video
            controls
            playsInline
            muted
            aria-label="Two moons orbiting a planet, silent animation"
            onLoadedMetadata={() => setUnavailable(false)}
            onError={() => setUnavailable(true)}
          >
            {job && job.format !== 'gif' && (
              <source src={job.url} type={job.format === 'mov' ? 'video/quicktime' : `video/${job.format}`} />
            )}
            <source src={source} type="video/mp4" />
            <source src="/demo/clip-medium.webm" type="video/webm" />
          </video>
        )}
        {sample.category === 'Audio' && (
          <audio
            controls
            src={job?.url ?? source}
            aria-label="A short musical chime"
            onError={() => setUnavailable(true)}
          />
        )}
        {sample.category === 'Document' && (
          <iframe sandbox="" title="Field notes" src={job?.format === 'txt' ? job.url : source} />
        )}
      </div>
      <div className="demo-dialog-actions">
        <span role="status">
          {unavailable
            ? 'This browser can’t preview the sample.'
            : `Sample preview · ${fileSize(job?.size ?? sample.size)}`}
        </span>
        {(job || unavailable) && (
          <a className="demo-button success" href={job?.url ?? source} download={job?.file ?? sample.preview}>
            <FaDownload /> Download sample
          </a>
        )}
      </div>
    </>
  )
}

function SamplePicker({ selected, mode, apply }: Extract<DialogContent, { type: 'samples' }>) {
  const [choice, setChoice] = useState(selected)
  return (
    <form method="dialog" onSubmit={() => apply(choice)}>
      <p>Choose files for this batch. The demo never accesses your device’s files.</p>
      <div className="demo-picker">
        {samples.map((file) => {
          const disabled = mode === 'Compress' && !file.compression
          return (
            <label key={file.name} data-category={file.category}>
              <input
                type="checkbox"
                checked={!disabled && choice.includes(file)}
                disabled={disabled}
                onChange={(event) =>
                  setChoice(event.target.checked ? [...choice, file] : choice.filter((item) => item !== file))
                }
              />
              <FormatIcon category={file.category} />
              {filename(file)}
              <small>{disabled ? 'Convert only' : fileSize(file.size)}</small>
            </label>
          )
        })}
      </div>
      <div className="demo-dialog-actions">
        <button type="submit" className="demo-button demo-run">
          Update batch
        </button>
      </div>
    </form>
  )
}

function Settings({ current, save }: Extract<DialogContent, { type: 'settings' }>) {
  const [choices, setChoices] = useState(current)
  return (
    <form method="dialog" onSubmit={() => save(choices)}>
      <p>Set defaults for pending files and future batches in this demo.</p>
      <table className="demo-table demo-defaults" aria-label="Default settings">
        <thead>
          <tr>
            <th>Input</th>
            <th>Format</th>
            <th>Quality</th>
            <th>Compression</th>
          </tr>
        </thead>
        <tbody>
          {samples.map((file) => {
            const choice = choices[file.name]
            const change = (patch: Partial<typeof choice>) =>
              setChoices({ ...choices, [file.name]: { ...choice, ...patch } })
            return (
              <tr key={file.name}>
                <th scope="row">{file.input.toUpperCase()}</th>
                <Options sample={file} choice={choice} mode="Convert" change={change} />
                <td data-label="Compression">
                  {file.compression ? (
                    <DemoSelect
                      label={`Default compression for ${file.input}`}
                      options={levels}
                      value={choice.level}
                      change={(level) => change({ level })}
                    />
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="demo-dialog-actions">
        <button type="button" className="demo-button" onClick={() => setChoices(defaults)}>
          Restore defaults
        </button>
        <button type="submit" className="demo-button demo-run">
          Save settings
        </button>
      </div>
    </form>
  )
}

export default function DemoDialog({ content, close }: { content: DialogContent; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title =
    content.type === 'preview'
      ? (content.row.job?.file ?? filename(content.row.sample))
      : content.type === 'samples'
        ? 'Choose sample files'
        : 'Settings'
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  return (
    <dialog
      className="demo-dialog"
      ref={dialog}
      onClose={close}
      aria-labelledby="demo-dialog-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div>
        <div className="demo-heading">
          <h3 id="demo-dialog-title">{title}</h3>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
            <LuX />
          </button>
        </div>
        {content.type === 'preview' && <SamplePreview {...content} />}
        {content.type === 'samples' && <SamplePicker {...content} />}
        {content.type === 'settings' && <Settings {...content} />}
      </div>
    </dialog>
  )
}
