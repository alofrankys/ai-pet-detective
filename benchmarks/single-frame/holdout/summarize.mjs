import fs from 'node:fs/promises'
import path from 'node:path'

const manifest = JSON.parse(await fs.readFile(new URL('manifest.json', import.meta.url), 'utf8'))
const frozen = JSON.parse(await fs.readFile(new URL('frozen.json', import.meta.url), 'utf8'))
const directory = process.argv[2] || 'data/reports/single-frame-holdout'
const aliases = ['visionpsy2-490m', 'visionpsy2-850m']
const groups = [...new Set(manifest.map(item => item.group))]
const fraction = (numerator, denominator) => `${numerator}/${denominator}`

for (const alias of aliases) {
  const run = JSON.parse(await fs.readFile(path.join(directory, alias + '.json'), 'utf8'))
  if (run.alias !== alias || run.results.length !== manifest.length ||
      Object.entries(frozen).some(([file, hash]) => run.frozen[file] !== hash) ||
      run.results.some((row, i) => row.id !== manifest[i].id ||
        row.group !== manifest[i].group || row.sha256 !== manifest[i].sha256)) {
    throw new Error(`Incomplete or incompatible results for ${alias}`)
  }
  console.log(alias)
  for (const group of [...groups, 'total']) {
    const rows = group === 'total' ? run.results : run.results.filter(row => row.group === group)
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
