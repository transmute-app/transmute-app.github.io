import { useState } from 'react'
import { FaCheckCircle, FaChevronDown, FaDownload, FaEye, FaSort, FaSortDown, FaSortUp, FaTrash } from 'react-icons/fa'
import { FaHourglassHalf, FaSpinner } from 'react-icons/fa6'
import { useHydratedField } from '../../hooks/useHydratedField'
import { filename, fileSize, levels, qualities, type Choice, type Job, type Mode, type Sample } from './samples'

interface SelectProps<T extends string> {
  label: string
  value: T
  options: readonly T[]
  change: (value: T) => void
}

export function DemoSelect<T extends string>({ label, value, options, change }: SelectProps<T>) {
  const apply = (field: HTMLSelectElement) => change(options[field.selectedIndex])
  const ref = useHydratedField(value, apply)
  return (
    <label className="demo-select">
      <select ref={ref} aria-label={label} value={value} onChange={(event) => apply(event.currentTarget)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option.toUpperCase()}
          </option>
        ))}
      </select>
      <FaChevronDown aria-hidden="true" />
    </label>
  )
}

export function Options({
  sample,
  choice,
  change,
  mode,
}: {
  sample: Sample
  choice: Choice
  change: (change: Partial<Choice>) => void
  mode: Mode
}) {
  const name = filename(sample)
  if (mode === 'Compress') {
    return (
      <td data-label="Level">
        <DemoSelect
          label={`Compression level for ${name}`}
          options={levels}
          value={choice.level}
          change={(level) => change({ level })}
        />
      </td>
    )
  }
  return (
    <>
      <td data-label="Format">
        <DemoSelect
          label={`Output format for ${name}`}
          options={Object.keys(sample.outputs)}
          value={choice.format}
          change={(format) => change({ format })}
        />
      </td>
      <td data-label="Quality">
        {typeof sample.outputs[choice.format] !== 'number' ? (
          <DemoSelect
            label={`Quality for ${name}`}
            options={qualities}
            value={choice.quality}
            change={(quality) => change({ quality })}
          />
        ) : (
          '—'
        )}
      </td>
    </>
  )
}

export interface DemoRow {
  key: string
  sample: Sample
  job?: Job
  choice?: Choice
}

type Column = 'Filename' | 'Format' | 'Size' | 'Date'

interface TableProps {
  rows: DemoRow[]
  label: string
  mode: Mode
  selected?: string[]
  select?: (ids: string[]) => void
  update?: (sample: Sample, change: Partial<Choice>) => void
  running?: number
  preview: (row: DemoRow) => void
  remove: (row: DemoRow) => void
}

const nameOf = (row: DemoRow) => row.job?.file ?? filename(row.sample)
const formatOf = (row: DemoRow) => row.job?.format ?? row.choice?.format ?? row.sample.input
const sizeOf = (row: DemoRow) => row.job?.size ?? row.sample.size

export default function DemoTable({
  rows,
  label,
  mode,
  selected = [],
  select,
  update,
  running,
  preview,
  remove,
}: TableProps) {
  const [sort, setSort] = useState<{ column: Column; ascending: boolean }>()
  const compress = mode === 'Compress'
  const showQuality = !compress && (!!update || !!rows[0]?.job)
  const selectable = rows.filter((row) => !row.job || row.job.complete)
  const all = selectable.length > 0 && selectable.every((row) => selected.includes(row.key))

  function compare(a: DemoRow, b: DemoRow) {
    if (!sort) return 0
    const direction = sort.ascending ? 1 : -1
    switch (sort.column) {
      case 'Filename':
        return direction * nameOf(a).localeCompare(nameOf(b))
      case 'Size':
        return direction * (sizeOf(a) - sizeOf(b))
      case 'Format':
        return direction * formatOf(a).localeCompare(formatOf(b))
      case 'Date':
        return direction * ((a.job?.id ?? 0) - (b.job?.id ?? 0))
    }
  }

  function heading(column: Column) {
    const active = sort?.column === column
    const Icon = !active ? FaSort : sort.ascending ? FaSortUp : FaSortDown
    return (
      <th
        scope="col"
        className={column === 'Date' ? 'demo-date' : undefined}
        aria-sort={active ? (sort.ascending ? 'ascending' : 'descending') : undefined}
      >
        {!select && <span className="demo-column-label">{column}</span>}
        <button type="button" onClick={() => setSort({ column, ascending: !active || !sort.ascending })}>
          {column} <Icon aria-hidden="true" />
        </button>
      </th>
    )
  }

  return (
    <table className="demo-table" aria-label={label} data-library={!!select && !rows[0]?.job}>
      <thead className={select ? 'demo-bulk' : undefined}>
        <tr>
          {select && (
            <th scope="col" className="demo-tick" aria-label="Select">
              <label>
                <input
                  type="checkbox"
                  aria-label="Select all"
                  checked={all}
                  disabled={!selectable.length}
                  onChange={() => select(all ? [] : selectable.map((row) => row.key))}
                />
              </label>
            </th>
          )}
          {heading('Filename')}
          {compress ? <th scope="col">Compression level</th> : heading('Format')}
          {showQuality && <th scope="col">Quality</th>}
          {heading('Size')}
          {select &&
            (rows[0]?.job ? (
              heading('Date')
            ) : (
              <th className="demo-date" scope="col">
                Date
              </th>
            ))}
          {rows[0]?.job && <th scope="col">Status</th>}
          <th scope="col" className="text-right">
            Actions
          </th>
        </tr>
      </thead>
      <tbody>
        {[...rows].sort(compare).map((row) => {
          const { key, sample, job, choice } = row
          const name = nameOf(row)
          const waiting = job && !job.complete
          const active = job?.id === running
          const status = job?.complete ? 'Completed' : active ? 'Running' : 'Queued'
          const StatusIcon = job?.complete ? FaCheckCircle : active ? FaSpinner : FaHourglassHalf
          return (
            <tr key={key} data-selected={selected.includes(key)}>
              {select && (
                <td className="demo-tick">
                  <label>
                    <input
                      type="checkbox"
                      aria-label={`Select ${name}`}
                      disabled={waiting}
                      checked={selected.includes(key)}
                      onChange={(event) =>
                        select(event.target.checked ? [...selected, key] : selected.filter((id) => id !== key))
                      }
                    />
                  </label>
                </td>
              )}
              <th scope="row">
                {name}
                <small>{fileSize(sizeOf(row))}</small>
              </th>
              {update && choice ? (
                <Options sample={sample} choice={choice} mode={mode} change={(patch) => update(sample, patch)} />
              ) : (
                <>
                  <td data-label={compress ? 'Level' : 'Format'}>
                    <span className={job ? 'demo-badge' : 'demo-badge original'}>
                      {compress ? job?.quality : formatOf(row)}
                    </span>
                  </td>
                  {showQuality && (
                    <td data-label="Quality">
                      {job?.quality ? <span className="demo-badge">{job.quality}</span> : '—'}
                    </td>
                  )}
                </>
              )}
              <td className="demo-size">{fileSize(sizeOf(row))}</td>
              {select && <td className="demo-date">{job?.date ?? 'Earlier'}</td>}
              {job && (
                <td className="demo-status" title={status}>
                  <StatusIcon
                    aria-hidden="true"
                    className={waiting ? (active ? 'animate-spin' : '') : 'demo-success'}
                  />
                  <span className="sr-only">{status}</span>
                </td>
              )}
              <td className="demo-actions">
                <div>
                  {!waiting && (
                    <>
                      <button type="button" title="Preview" aria-label={`Preview ${name}`} onClick={() => preview(row)}>
                        <FaEye />
                      </button>
                      {job && (
                        <a
                          className="demo-success"
                          href={job.url}
                          download={name}
                          title="Download sample"
                          aria-label={`Download ${name}`}
                        >
                          <FaDownload />
                        </a>
                      )}
                      <button
                        type="button"
                        className="demo-remove"
                        title="Remove"
                        aria-label={`Remove ${name}`}
                        onClick={() => remove(row)}
                      >
                        <FaTrash />
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
