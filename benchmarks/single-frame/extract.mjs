import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const work = path.join(root, 'data/reports/single-frame-benchmark/frames')
const readJson = async name => JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'))
const annotations = await readJson('annotations.json')
const reference = await readJson('reference-results.json')
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')

for (const source of Object.values(reference.sources)) {
  const file = path.join(root, source.file)
  if (sha256(await readFile(file)) !== source.sha256) throw new Error(`Video hash mismatch: ${source.file}`)
}

await mkdir(work, { recursive: true })
for (const { file } of annotations) {
  const [, source, timestamp] = /^(poodle|puppy)-(\d+(?:\.\d+)?)\.jpg$/.exec(file)
  const video = path.join(root, reference.sources[source].file)
  const bytes = execFileSync(process.env.FFMPEG || 'ffmpeg', [
    '-nostdin', '-loglevel', 'error', '-ss', timestamp, '-i', video,
    '-frames:v', '1', '-vf', 'scale=480:-1', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', 'pipe:1'
  ])
  if (sha256(bytes) !== reference.frame_sha256[file]) {
    throw new Error(`Frame hash mismatch: ${file}. The reference was extracted with FFmpeg 8.1.2.`)
  }
  await writeFile(path.join(work, file), bytes)
}
console.log(`${annotations.length} frames verified in data/reports/single-frame-benchmark/frames/`)
