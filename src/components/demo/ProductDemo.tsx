import { useEffect, useRef, useState, type ReactNode } from 'react'
import { FaDownload, FaSyncAlt, FaTimes } from 'react-icons/fa'
import { FaArrowRightArrowLeft, FaClockRotateLeft, FaFile, FaGear, FaUser } from 'react-icons/fa6'
import { LuArrowRight, LuImages, LuRotateCcw, LuUpload } from 'react-icons/lu'
import { trackAction } from '../../lib/analytics'
import DemoDialog, { type DialogContent } from './DemoDialog'
import DemoTable, { type DemoRow } from './DemoTable'
import {
  defaults,
  downloadExamples,
  exampleJobs,
  sampleJob,
  samples,
  type Choice,
  type Job,
  type Mode,
  type Sample,
} from './samples'
import './demo.css'

const pages = [
  { label: 'Workspace', icon: FaArrowRightArrowLeft },
  { label: 'Files', icon: FaFile },
  { label: 'Jobs', icon: FaClockRotateLeft },
] as const
type Page = (typeof pages)[number]['label']

function ModeToggle({
  mode,
  onChange,
  history = false,
  disabled = false,
}: {
  mode: Mode
  onChange: (mode: Mode) => void
  history?: boolean
  disabled?: boolean
}) {
  return (
    <div
      className="demo-mode inline-flex rounded-lg border border-surface-dark bg-surface-dark/40 p-0.5"
      role="group"
      aria-label={history ? 'Job type' : 'Operation mode'}
    >
      {(['Convert', 'Compress'] as const).map((value) => (
        <button
          key={value}
          type="button"
          disabled={disabled}
          aria-pressed={value === mode}
          onClick={() => {
            if (value !== mode) onChange(value)
          }}
        >
          {history ? (value === 'Convert' ? 'Conversions' : 'Compressions') : value}
        </button>
      ))}
    </div>
  )
}

function Download({ jobs }: { jobs: Job[] }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const waiting = jobs.some((job) => !job.complete)
  async function download() {
    setBusy(true)
    setError(false)
    try {
      await downloadExamples(jobs)
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }
  if (jobs.length === 1 && !waiting) {
    return (
      <a className="demo-button success" href={jobs[0].url} download={jobs[0].file}>
        <FaDownload />
        Download sample
      </a>
    )
  }
  return (
    <>
      {error && <span role="alert">Couldn’t load the samples. Try again.</span>}
      <button className="demo-button success" type="button" disabled={busy || waiting} onClick={download}>
        <FaDownload />
        {busy ? 'Preparing ZIP…' : jobs.length === 1 ? 'Download sample' : `Download ${jobs.length} files`}
      </button>
    </>
  )
}

const countFiles = (count: number) => `${count} ${count === 1 ? 'file' : 'files'}`
const resultRow = (job: Job): DemoRow => ({ key: String(job.id), sample: job.sample, job })

function Workspace() {
  const [page, setPage] = useState<Page>('Workspace')
  const [mode, setMode] = useState<Mode>('Convert')
  const [historyMode, setHistoryMode] = useState<Mode>('Convert')
  const [preferences, setPreferences] = useState(defaults)
  const [choices, setChoices] = useState(defaults)
  const [files, setFiles] = useState(samples)
  const [pending, setPending] = useState(samples.slice(0, 3))
  const [jobs, setJobs] = useState(exampleJobs)
  const [batch, setBatch] = useState<number[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [dialog, setDialog] = useState<DialogContent | null>(null)
  const nextId = useRef(exampleJobs.length)

  const ready = pending.filter((file) => mode === 'Convert' || file.compression)
  const results = jobs.filter((job) => batch.includes(job.id))
  const running = jobs.find((job) => !job.complete)
  const history = jobs.filter((job) => job.mode === historyMode)
  const chosen = history.filter((job) => selected.includes(String(job.id)))

  // The queue only reveals sample results. Navigating between views leaves it running.
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => {
      setJobs((current) => current.map((job) => (job === running ? { ...job, complete: true } : job)))
      // The queue runs in batch order. Count only the last job, outside the state updater.
      if (running.id === batch.at(-1)) trackAction('demo_completed', running.mode.toLowerCase())
    }, 820)
    return () => window.clearTimeout(timer)
  }, [running, batch])

  function navigate(next: Page) {
    setSelected([])
    setPage(next)
  }

  function choose(items: Sample[]) {
    setFiles((current) => [...new Set([...current, ...items])])
    // Keep edits on files still in the queue. Fresh files use the saved defaults.
    const next = { ...preferences }
    for (const item of items) {
      if (pending.includes(item)) next[item.name] = choices[item.name]
    }
    setChoices(next)
    setPending(items)
    setBatch([])
    navigate('Workspace')
  }

  function runBatch() {
    const date = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    const added = ready.map((file) => sampleJob(file, choices[file.name], mode, nextId.current++, date))
    setJobs([...added, ...jobs])
    setBatch(added.map((job) => job.id))
    setHistoryMode(mode)
    setPending(pending.filter((file) => !ready.includes(file)))
  }

  function removeFiles(ids: string[]) {
    setFiles(files.filter((file) => !ids.includes(file.name)))
    setPending(pending.filter((file) => !ids.includes(file.name)))
    setSelected(selected.filter((id) => !ids.includes(id)))
  }

  function removeJobs(ids: string[]) {
    setJobs(jobs.filter((job) => !ids.includes(String(job.id))))
    setSelected(selected.filter((id) => !ids.includes(id)))
  }

  function update(file: Sample, patch: Partial<Choice>) {
    setChoices((current) => ({ ...current, [file.name]: { ...current[file.name], ...patch } }))
  }

  function settings() {
    setDialog({
      type: 'settings',
      current: preferences,
      save: (values) => {
        setPreferences(values)
        setChoices(values)
      },
    })
  }

  const preview = (row: DemoRow) => setDialog({ type: 'preview', row })
  const hasResults = results.length > 0
  const empty = !hasResults && !ready.length
  const picker = () => setDialog({ type: 'samples', selected: pending, mode, apply: choose })
  const outputNames = ready.map((file) => `${file.name}.${mode === 'Convert' ? choices[file.name].format : file.input}`)

  return (
    <div
      className="demo-app"
      role="region"
      aria-label="Transmute interactive demo"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        if (!running && !dialog) picker()
      }}
    >
      <div className="demo-header">
        <div className="demo-nav mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button type="button" className="demo-brand flex items-center" onClick={() => navigate('Workspace')}>
            <img src="/icons/beaker-red.svg" width="32" height="32" alt="" />
            Transmute
          </button>
          <div className="demo-pages" role="group" aria-label="Demo sections">
            {pages.map(({ label, icon: Icon }) => (
              <button type="button" key={label} aria-pressed={page === label} onClick={() => navigate(label)}>
                <Icon aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
          <button
            className="demo-profile"
            type="button"
            aria-label="Demo settings"
            aria-haspopup="dialog"
            onClick={settings}
          >
            <FaUser aria-hidden="true" /> Demo <FaGear aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="demo-body bg-gradient-to-br from-surface-dark to-surface-light">
        {page === 'Workspace' && (
          <div className={empty ? 'demo-empty' : 'mx-auto max-w-4xl'}>
            <div className="demo-heading">
              <h3>Transmute</h3>
              {empty && <p>Pick a sample, choose a format, Transmute.</p>}
              <ModeToggle
                mode={mode}
                disabled={!!running}
                onChange={(next) => {
                  setMode(next)
                  setBatch([])
                }}
              />
            </div>
            <button type="button" className="demo-add" disabled={!!running} aria-haspopup="dialog" onClick={picker}>
              <LuUpload aria-hidden="true" />
              Choose sample files
            </button>
            {!hasResults && ready.length !== pending.length && (
              <p className="demo-hint">Switch to Convert to include report.docx.</p>
            )}
            {hasResults ? (
              <>
                <div className="demo-heading demo-results">
                  <h4>
                    {running
                      ? `Processing (${results.indexOf(running) + 1} of ${results.length})`
                      : `Completed (${results.length})`}
                  </h4>
                  <div className="demo-buttons">
                    <Download jobs={results} />
                    <button type="button" className="demo-button" disabled={!!running} onClick={() => setBatch([])}>
                      <FaTimes /> Clear
                    </button>
                  </div>
                </div>
                <DemoTable
                  label="Batch results"
                  mode={mode}
                  rows={results.map(resultRow)}
                  running={running?.id}
                  preview={preview}
                  remove={(row) => removeJobs([row.key])}
                />
                <div className="demo-restart">
                  {running ? (
                    <span className="demo-current">
                      <FaSyncAlt aria-hidden="true" />
                      {running.file}
                    </span>
                  ) : (
                    <button type="button" onClick={() => choose([...results.map((job) => job.sample), ...pending])}>
                      <LuRotateCcw />
                      Run another batch
                    </button>
                  )}
                  <button type="button" onClick={() => navigate('Jobs')}>
                    View jobs <LuArrowRight />
                  </button>
                </div>
              </>
            ) : ready.length > 0 ? (
              <>
                <div className="demo-heading">
                  <h4>Pending ({ready.length})</h4>
                  <div className="demo-buttons">
                    <button type="button" className="demo-button demo-run" onClick={runBatch}>
                      <FaSyncAlt aria-hidden="true" />
                      {mode} {countFiles(ready.length)}
                    </button>
                    <button type="button" className="demo-button" onClick={() => setPending([])}>
                      <FaTimes /> Clear
                    </button>
                  </div>
                </div>
                <DemoTable
                  key={mode}
                  label="Pending files"
                  mode={mode}
                  update={update}
                  preview={preview}
                  remove={(row) => setPending(pending.filter((file) => file !== row.sample))}
                  rows={ready.map((sample) => ({ key: sample.name, sample, choice: choices[sample.name] }))}
                />
                <div className="demo-output" aria-live="polite">
                  <FaArrowRightArrowLeft aria-hidden="true" />
                  {outputNames.join(' · ')}
                </div>
              </>
            ) : null}
          </div>
        )}
        {page === 'Files' && (
          <div className="mx-auto max-w-6xl">
            <div className="demo-heading">
              <h3>Files</h3>
              {selected.length > 0 && (
                <div className="demo-buttons">
                  <button
                    className="demo-button demo-run"
                    type="button"
                    disabled={!!running}
                    onClick={() => {
                      setMode('Convert')
                      choose(files.filter((file) => selected.includes(file.name)))
                    }}
                  >
                    Convert {countFiles(selected.length)}
                  </button>
                  <button className="demo-button" type="button" onClick={() => removeFiles(selected)}>
                    Remove selected
                  </button>
                </div>
              )}
            </div>
            {files.length > 0 ? (
              <DemoTable
                label="File library"
                mode="Convert"
                rows={files.map((sample) => ({ sample, key: sample.name }))}
                selected={selected}
                select={setSelected}
                preview={preview}
                remove={(row) => removeFiles([row.key])}
              />
            ) : (
              <p className="demo-hint">No files left. Choose sample files in the workspace to add them again.</p>
            )}
          </div>
        )}
        {page === 'Jobs' && (
          <div className="mx-auto max-w-6xl">
            <div className="demo-heading">
              <h3>Jobs</h3>
              {chosen.length > 0 && (
                <div className="demo-buttons">
                  <Download jobs={chosen} />
                  <button className="demo-button" type="button" onClick={() => removeJobs(selected)}>
                    Remove selected
                  </button>
                </div>
              )}
            </div>
            <ModeToggle
              mode={historyMode}
              history
              onChange={(next) => {
                setHistoryMode(next)
                setSelected([])
              }}
            />
            {history.length > 0 ? (
              <DemoTable
                key={historyMode}
                label="Job history"
                mode={historyMode}
                rows={history.map(resultRow)}
                selected={selected}
                select={setSelected}
                running={running?.id}
                preview={preview}
                remove={(row) => removeJobs([row.key])}
              />
            ) : (
              <p className="demo-hint">No {historyMode === 'Convert' ? 'conversions' : 'compressions'} yet.</p>
            )}
          </div>
        )}
        <span role="status" className="sr-only">
          {running ? `Processing ${running.file}` : hasResults ? 'Sample batch completed' : ''}
        </span>
      </div>
      {dialog && <DemoDialog content={dialog} close={() => setDialog(null)} />}
    </div>
  )
}

export default function ProductDemo({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(0)
  const [screenshots, setScreenshots] = useState(false)

  // On client-side entry the browser may look for the fragment before React mounts it.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id === 'product-gallery' || id === 'workspace-preview') {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])

  return (
    <div id="product-gallery">
      <div className="demo-tools">
        <div className="demo-views" role="group" aria-label="Explore Transmute">
          <button type="button" aria-pressed={!screenshots} onClick={() => setScreenshots(false)}>
            <FaArrowRightArrowLeft />
            Interactive demo
          </button>
          <button type="button" aria-pressed={screenshots} onClick={() => setScreenshots(true)}>
            <LuImages /> Screenshots
          </button>
        </div>
        {!screenshots && (
          <button
            type="button"
            aria-label="Reset demo"
            title="Reset demo"
            className="demo-reset"
            onClick={() => setSession(session + 1)}
          >
            <LuRotateCcw />
            Reset demo
          </button>
        )}
      </div>
      <div className="demo-session" hidden={screenshots}>
        <Workspace key={session} />
      </div>
      <div className="demo-screens" hidden={!screenshots}>
        {children}
      </div>
    </div>
  )
}
