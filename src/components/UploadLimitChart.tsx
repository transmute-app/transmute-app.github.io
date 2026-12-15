import { useState } from 'react'
import { useHydratedField } from '../hooks/useHydratedField'

const results = [
  ['Transmute · Low', 9588432],
  ['Transmute · Medium', 16469038],
  ['ConvertX · FFmpeg', 16463476],
  ['VERT · Auto', 17361372],
] as const

export default function UploadLimitChart() {
  const [limit, setLimit] = useState(10)
  const slider = useHydratedField<HTMLInputElement>(String(limit), (field) => setLimit(field.valueAsNumber))
  const count = results.filter(([, bytes]) => bytes <= limit * 1e6).length
  return (
    <figure className="upload-limit rounded-2xl border border-white/10 bg-[#101a2c] p-4 sm:p-6">
      <label htmlFor="upload-limit" className="flex justify-between font-semibold text-white">
        Upload limit <span className="tabular-nums">{limit} MB</span>
      </label>
      <input ref={slider} id="upload-limit" type="range" min="5" max="20" step="0.5" value={limit}
        aria-valuetext={limit + ' MB'} className="my-4 block w-full cursor-pointer accent-[#fb8279]"
        onChange={event => setLimit(event.target.valueAsNumber)} />
      <div aria-live="polite" aria-atomic="true">
        {results.map(([label, bytes]) => {
          const fits = bytes <= limit * 1e6
          return <div key={label} className="py-2">
            <div className="flex flex-wrap justify-between gap-x-2 text-sm">
              <span>{label}</span>
              <span className={fits ? 'text-[#8bd8bf]' : 'text-slate-300'}>
                {(bytes / 1e6).toFixed(2)} MB · {fits ? 'Fits' : 'Over'}
              </span>
            </div>
            <div aria-hidden="true" className="relative my-2 h-2 rounded-full bg-[#243148]">
              <div className={'h-full rounded-full ' + (fits ? 'bg-[#8bd8bf]' : 'bg-[#8193b1]')}
                style={{ width: bytes / 200000 + '%' }} />
              <div className="absolute -inset-y-1 w-0.5 bg-[#fb8279]" style={{ left: limit * 5 + '%' }} />
            </div>
          </div>
        })}
        <div className="text-sm text-slate-300">{count} of 4 files fit within {limit} MB.</div>
      </div>
    </figure>
  )
}
