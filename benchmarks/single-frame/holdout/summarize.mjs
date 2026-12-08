import fs from 'node:fs/promises'
import path from 'node:path'

import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { dataset, work } from './paths.mjs'

const first = fileURLToPath(new URL('./', import.meta.url))
const combined = process.argv[2] === '--combined'
const datasets = combined ? [first, path.join(first, 'wave2')] : [dataset]
const aliases = ['visionpsy2-490m', 'visionpsy2-850m']
const fraction = (numerator, denominator) => `${numerator}/${denominator}`

const cohorts = await Promise.all(datasets.map(async folder => {
  const manifest = JSON.parse(await fs.readFile(path.join(folder, 'manifest.json'), 'utf8'))
  const frozen = JSON.parse(await fs.readFile(path.join(folder, 'frozen.json'), 'utf8'))
  for (const [file, hash] of Object.entries(frozen)) {
    const actual = createHash('sha256').update(await fs.readFile(path.join(folder, file))).digest('hex')
    if (actual !== hash) throw new Error(`Frozen input changed: ${file}`)
  }
  const directory = combined ? path.join(folder, 'results') : process.argv[2] || work
  return { manifest, frozen, directory }
}))
const manifest = cohorts.flatMap(cohort => cohort.manifest)
const groups = [...new Set(manifest.map(item => item.group))]
if (combined && (
  cohorts[0].frozen['request.json'] !== cohorts[1].frozen['../request.json'] ||
  cohorts[0].frozen['PROTOCOL.md'] !== cohorts[1].frozen['../PROTOCOL.md'] ||
  ['id', 'source_url', 'source_sha256', 'sha256'].some(field => new Set(manifest.map(item => item[field])).size !== manifest.length)
)) throw new Error('The combined summary requires disjoint sources and the same request and protocol')

for (const alias of aliases) {
  const batches = await Promise.all(cohorts.map(async ({ manifest, frozen, directory }) => {
    const run = JSON.parse(await fs.readFile(path.join(directory, alias + '.json'), 'utf8'))
    if (run.alias !== alias || run.results.length !== manifest.length ||
        Object.entries(frozen).some(([file, hash]) => run.frozen[file] !== hash) ||
        run.results.some((row, i) => row.id !== manifest[i].id ||
          row.group !== manifest[i].group || row.sha256 !== manifest[i].sha256)) {
      throw new Error(`Incomplete or incompatible results for ${alias} in ${directory}`)
    }
    return run.results
  }))
  const results = batches.flat()
  if (combined && results.some(row => row.runtime && row.runtime !== 'b11938-19cce6919')) {
    throw new Error(`Runtime mismatch for ${alias}`)
  }
  console.log(alias)
  for (const group of [...groups, 'total']) {
    const rows = group === 'total' ? results : results.filter(row => row.group === group)
    const num = predicate => rows.filter(predicate).length
    const evaluable = num(row => row.layout_correct !== null)
    const negative = num(row => row.group === 'negative')
    const timings = rows.map(row => row.elapsed_ms).sort((a, b) => a - b)
    const median = (timings[Math.floor((timings.length - 1) / 2)] + timings[Math.floor(timings.length / 2)]) / 2
    const p95 = timings[Math.ceil(timings.length * 0.95) - 1]
    const overcount = num(row => row.group !== 'negative' && row.overcount)
    console.log([
      group,
      fraction(num(row => row.count_correct), rows.length),
      fraction(num(row => row.layout_correct), evaluable),
      fraction(num(row => row.both_correct), evaluable),
      negative ? fraction(num(row => row.false_positive), negative) : '—',
      rows.length > negative ? fraction(overcount, rows.length - negative) : '—',
      fraction(num(row => !row.valid), rows.length),
      fraction(num(row => row.abstention), rows.length),
      median,
      p95
    ].join(' | '))
  }
}
