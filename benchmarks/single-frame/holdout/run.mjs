import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'

const here = path.dirname(fileURLToPath(import.meta.url))
const work = fileURLToPath(new URL('../../../data/reports/single-frame-holdout/', import.meta.url))
const [port, alias] = process.argv.slice(2)
if (!/^\d+$/.test(port || '') || !/^visionpsy2-(490m|850m)$/.test(alias || '')) {
  throw new Error('Usage: node benchmarks/single-frame/holdout/run.mjs PORT MODEL')
}
const base = `http://127.0.0.1:${port}`
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const frozen = JSON.parse(await fs.readFile(path.join(here, 'frozen.json'), 'utf8'))
for (const [file, hash] of Object.entries(frozen)) {
  if (sha(await fs.readFile(path.join(here, file))) !== hash) throw new Error(`Frozen input changed: ${file}`)
}
const manifest = JSON.parse(await fs.readFile(path.join(here, 'manifest.json'), 'utf8'))
const { prompt, settings, schema } = JSON.parse(await fs.readFile(path.join(here, 'request.json'), 'utf8'))
const images = await Promise.all(manifest.map(async ({ id, sha256 }) => {
  const bytes = await fs.readFile(path.join(work, 'frames', id + '.jpg'))
  if (sha(bytes) !== sha256) throw new Error(`Image hash mismatch: ${id}`)
  return bytes
}))
const inventory = await fetch(base + '/v1/models', { signal: AbortSignal.timeout(8000) }).then(r => r.json())
if (!inventory.data?.some(item => item.id === alias)) throw new Error(`Expected local model ${alias}`)
const body = {
  ...settings, model: alias,
  response_format: { type: 'json_schema', json_schema: { name: 'visible_dogs', strict: true, schema } }
}
const filename = path.join(work, alias + '.json')
const results = []
for (const [index, item] of manifest.entries()) {
  const start = performance.now()
  let raw = ''
  let payload
  let reason
  let status
  try {
    const response = await fetch(base + '/v1/chat/completions', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...body, messages: [{
        role: 'user', content: [
          { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + images[index].toString('base64') } },
          { type: 'text', text: prompt }
        ]
      }] }),
      signal: AbortSignal.timeout(45000)
    })
    status = response.status
    payload = await response.json()
    raw = payload?.choices?.[0]?.message?.content || ''
    if (!response.ok || payload?.model !== alias) reason = 'HTTP failure or model alias mismatch'
  } catch (error) {
    reason = error.name
  }
  let answer
  try { answer = JSON.parse(raw) } catch { reason ||= 'invalid JSON' }
  if (!reason && (payload.choices?.[0]?.finish_reason !== 'stop' || !answer ||
      Object.keys(answer).length !== 2 ||
      !(answer.count === null || (Number.isSafeInteger(answer.count) && answer.count >= 0)) ||
      !schema.properties.layout.enum.includes(answer.layout))) reason = 'schema or incomplete response'

  const valid = !reason
  const countCorrect = valid && answer.count === item.count
  const layoutCorrect = item.layout === null ? null : valid && answer.layout === item.layout
  const row = {
    id: item.id, group: item.group, sha256: item.sha256, raw, status, valid, reason,
    runtime: payload?.system_fingerprint, finish_reason: payload?.choices?.[0]?.finish_reason,
    elapsed_ms: Math.round(performance.now() - start),
    count_correct: countCorrect, layout_correct: layoutCorrect,
    both_correct: layoutCorrect === null ? null : countCorrect && layoutCorrect,
    false_positive: item.count === 0 && valid && answer.count > 0,
    overcount: valid && answer.count > item.count,
    abstention: valid && (answer.count === null || answer.layout === 'uncertain')
  }
  results.push(row)
  await fs.writeFile(filename, JSON.stringify({ alias, frozen, results }, null, 2) + '\n')
  console.log(item.id, row.elapsed_ms, valid ? JSON.stringify(answer) : reason)
}
