import { useState } from 'react'
import results from '../data/videoBenchmarks.json'

type Result = (typeof results)[number]
const speedup = (row: Result) => row.cpu.seconds / row.nvidia.seconds
const presets = results.filter(row => row.output === 'MP4')
// Keep the time axis fixed when switching clips.
const maxSeconds = Math.max(...presets.flatMap(row => [row.cpu.seconds, row.nvidia.seconds]))
// MKV output used the matching M4V. The 1080p MOV was only in the preset tests.
const outputs = results
  .filter(row => row.preset === 'Medium' && row.source !== 'MOV')
  .sort((a, b) => speedup(b) - speedup(a))

export function PresetChart() {
  const [source, setSource] = useState('MKV')

  return (
    <figure className="video-bench">
      <figcaption className="flex flex-wrap items-center justify-between gap-3">
        <strong>MP4 conversion by preset</strong>
        <div role="group" aria-label="Source clip" className="flex rounded-lg bg-[#0d1729] p-1">
          {['MKV', 'MOV'].map(clip => (
            <button key={clip} type="button" aria-pressed={source === clip} onClick={() => setSource(clip)}>
              {clip} input
            </button>
          ))}
        </div>
      </figcaption>
      <div aria-live="polite" aria-atomic="true">
        <div className="bench-source">
          {source === 'MKV' ? 'MKV · 960 × 400 · 46.6 s' : 'MOV · 1920 × 1080 · 30.5 s'}
        </div>
        <table className="bench-presets">
          <caption className="sr-only">{source} to MP4, median conversion time, output size and frame similarity</caption>
          <thead>
            <tr><th>Preset</th><th>Mode</th><th colSpan={2}>Time (s)</th><th>Size (MB)</th><th>SSIM</th></tr>
          </thead>
          {presets.filter(row => row.source === source).map(row => (
            <tbody key={row.preset}>
              {(['cpu', 'nvidia'] as const).map(mode => (
                <tr key={mode}>
                  {mode === 'cpu' && (
                    <th scope="rowgroup" rowSpan={2}>
                      {row.preset}
                      <span className="bench-ratio"><span className="sr-only">Speedup </span>{speedup(row).toFixed(2)}×</span>
                    </th>
                  )}
                  <th scope="row" className={mode === 'cpu' ? 'bench-cpu' : 'bench-gpu'}>{mode === 'cpu' ? 'CPU' : 'NVIDIA'}</th>
                  <td className="bench-plot" aria-hidden="true">
                    <span className={mode === 'cpu' ? 'bench-cpu' : 'bench-gpu'} style={{ width: `${100 * row[mode].seconds / maxSeconds}%` }} />
                  </td>
                  <td>{row[mode].seconds.toFixed(2)}</td>
                  <td>{row[mode].mb.toFixed(2)}</td>
                  <td>{row[mode].ssim.toFixed(4)}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <div className="bench-note">Median of three runs. Speedup = CPU time ÷ NVIDIA time.</div>
    </figure>
  )
}

export function OutputChart() {
  return (
    <figure className="video-bench">
      <figcaption><strong>Video outputs at Medium</strong></figcaption>
      <table className="bench-outputs">
        <caption className="sr-only">Median conversion time and speedup for 12 video outputs</caption>
        <thead>
          <tr>
            <th>Output</th><th>CPU (s)</th><th>NVIDIA (s)</th>
            <th className="bench-plot" aria-hidden="true">
              <div className="bench-ticks"><span>0</span><span>1×</span><span>2×</span><span>3×</span><span>4×</span></div>
            </th>
            <th>Speedup</th>
          </tr>
        </thead>
        <tbody>
          {outputs.map(row => (
            <tr key={row.output}>
              <th scope="row">{row.output}</th>
              <td>{row.cpu.seconds.toFixed(2)}</td>
              <td>{row.nvidia.seconds.toFixed(2)}</td>
              <td className="bench-plot" aria-hidden="true">
                <div className="bench-scale">
                  <span className={speedup(row) > 1 ? 'bench-gpu' : 'bench-cpu'} style={{ width: `${speedup(row) / 4 * 100}%` }} />
                </div>
              </td>
              <td className={speedup(row) > 1 ? 'bench-gpu' : 'bench-cpu'}>{speedup(row).toFixed(2)}×</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="bench-note">At 1× both modes take the same time. Above 1×, NVIDIA finishes first.</div>
    </figure>
  )
}
