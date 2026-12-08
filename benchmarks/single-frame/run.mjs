import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'

const dir = path.dirname(fileURLToPath(import.meta.url))
const work = fileURLToPath(new URL('../../data/reports/single-frame-benchmark/', import.meta.url))
const [port, alias, profile] = process.argv.slice(2)
if (!/^\d+$/.test(port || '') || !/^visionpsy2-(490m|850m)$/.test(alias || '')) throw new Error('Usage: node benchmarks/single-frame/run.mjs PORT MODEL [cpu|demo]')
if (profile && !['cpu', 'demo'].includes(profile)) throw new Error('Unsupported profile')
const filename = alias + (profile ? '-' + profile : '') + '.json'
const base = `http://127.0.0.1:${port}`
const sha = data => createHash('sha256').update(data).digest('hex')
const annotationBytes = await fs.readFile(path.join(dir, 'annotations.json'))
const cases = JSON.parse(annotationBytes)
const annotations = profile === 'demo' ? cases.filter(item => item.kind !== 'overlap') : cases
const images = await Promise.all(annotations.map(item => fs.readFile(path.join(work, 'frames', item.file))))
const reference = JSON.parse(await fs.readFile(path.join(dir, 'reference-results.json'), 'utf8'))
for (const [index, item] of annotations.entries()) {
  if (sha(images[index]) !== reference.frame_sha256[item.file]) {
    throw new Error(`Input hash mismatch: ${item.file}. Run extract.mjs with the documented inputs and FFmpeg version.`)
  }
}
const layouts = ['none','single_left','single_center','single_right','side_by_side','overlapping','uncertain']
const prompt = 'Inspect this single image and count the visibly distinguishable dogs. Use null if you cannot tell. Then report their visible layout: none if zero, single_left/single_center/single_right for one dog (by its center in the full image), side_by_side for two with distinct bodies, overlapping for two with bodies partly hidden by one another, or uncertain if unclear. Reply only with JSON with count and layout. Count dogs, including puppies, and ignore toys. Use only visible evidence.'
const settings = {
  model: alias, temperature: 0, seed: 42, max_tokens: 96, cache_prompt: false, stream: false,
  response_format: { type: 'json_schema', json_schema: {
    name: 'visible_dogs', strict: true, schema: {
      type: 'object', properties: {
        count: { anyOf: [{ type: 'integer', minimum: 0 }, { type: 'null' }] },
        layout: { type: 'string', enum: layouts }
      }, required: ['count', 'layout'], additionalProperties: false
    }
  } }
}

function grade(raw, finish, expected) {
  let answer
  try { answer = JSON.parse(raw) } catch { return { verdict: 'invalid', reason: 'invalid JSON' } }
  if (finish !== 'stop' || !answer || Object.keys(answer).length !== 2 ||
      !(answer.count === null || (Number.isSafeInteger(answer.count) && answer.count >= 0)) ||
      !layouts.includes(answer.layout)) return { verdict: 'invalid', answer, reason: 'schema or incomplete response' }
  if (answer.count !== null && answer.count !== expected.count) return { verdict: 'wrong', answer, reason: 'count' }
  if (answer.count === null || answer.layout === 'uncertain') return { verdict: 'uncertain', answer, reason: 'abstention' }
  if (answer.layout !== expected.layout) return { verdict: 'wrong', answer, reason: 'layout' }
  return { verdict: 'correct', answer }
}
const modelsResponse = await fetch(base + '/v1/models', {signal: AbortSignal.timeout(8000)})
if (!modelsResponse.ok) throw new Error(`Model inventory HTTP ${modelsResponse.status}`)
const inventory = await modelsResponse.json()
if (!inventory.data?.some(item => item.id === alias)) throw new Error(`Expected local model ${alias}`)
const propsResponse = await fetch(base + '/props', {signal: AbortSignal.timeout(8000)})
const props = propsResponse.ok ? await propsResponse.json() : {}
const report = { model: alias, runtime: props.build_info || null,
  inventory: inventory.data, annotation_sha256: sha(annotationBytes), prompt, settings, runs: [] }
const passes = profile === 'demo' ? 1 : 3
for (let run = 1; run <= passes; run++) {
  for (const [index, item] of annotations.entries()) {
    const bytes = images[index]
    const start = performance.now()
    const response = await fetch(base + '/v1/chat/completions', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...settings, messages: [{
        role: 'user', content: [
          { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + bytes.toString('base64') } },
          { type: 'text', text: prompt }
        ]
      }] }),
      signal: AbortSignal.timeout(45000)
    })
    const body = await response.text()
    let payload
    try { payload = JSON.parse(body) } catch {}
    const choice = payload?.choices?.[0]
    const raw = choice?.message?.content || ''
    const result = response.ok && payload?.model === alias ? grade(raw, choice?.finish_reason, item) :
      { verdict: 'invalid', reason: `HTTP ${response.status} or mismatched model` }
    const row = {run, file: item.file, sha256: sha(bytes), elapsed_ms: Math.round(performance.now()-start),
      raw, finish_reason: choice?.finish_reason, timings: payload?.timings,
      fingerprint: payload?.system_fingerprint, ...result}
    report.runs.push(row)
    await fs.writeFile(path.join(work, filename), JSON.stringify(report, null, 2) + '\n')
    console.log(run, item.file, row.verdict, JSON.stringify(row.answer || raw), row.elapsed_ms)
  }
}
