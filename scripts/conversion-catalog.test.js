import assert from 'node:assert/strict'
import test from 'node:test'
import { buildSnapshot, catalogFormats } from './conversion-catalog.js'

function path(converter_name, input_format, output_format) {
  return { converter_name, input_format, output_format }
}

test('count each converter once per direction and show one link per pair', () => {
  const rows = [
    path('First', 'png', 'pdf'),
    path('First', 'PNG', 'PDF'),
    path('Second', 'png', 'pdf'),
    path('Third', 'png', 'pdf'),
    path('First', 'pdf', 'png'),
  ]
  const snapshot = buildSnapshot(rows, [])
  assert.deepEqual(snapshot.graph, { pdf: ['png'], png: ['pdf'] })
  assert.deepEqual(snapshot.stats, {
    formats: 2, conversions: 4, converters: 3, uniquePairs: 2, multiConverterPairs: 1,
  })
  assert.deepEqual(buildSnapshot(rows.reverse(), []), snapshot)
})

test('include new inputs and outputs, exclude retired formats and hide the dynamic output marker', () => {
  const metadata = [{ id: 'retired' }, { id: 'unsigned', hide: true }, { id: 'p7m', full_name: 'Signed container' }]
  const { graph, stats } = buildSnapshot([
    path('Archive', 'tar.gz', 'zip'),
    path('Signed', 'p7m', 'unsigned'),
  ], metadata)
  assert.equal(stats.formats, 3)
  assert.equal(stats.conversions, 2)
  assert.equal(stats.uniquePairs, 2)
  const formats = catalogFormats(graph, metadata)
  assert.deepEqual(formats.map(format => format.id), ['p7m', 'tar.gz', 'zip'])
  assert.equal(formats[0].full_name, 'Signed container')
  assert.equal(formats[1].sample_file, 'None')
})

test('reject empty or malformed exports before replacing the snapshot', () => {
  for (const rows of [[], {}, [null], [path('', 'png', 'pdf')], [path('Test', '../bad', 'pdf')]]) {
    assert.throws(() => buildSnapshot(rows, []), /compatibility/)
  }
})
