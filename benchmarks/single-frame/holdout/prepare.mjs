import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'

const here = path.dirname(fileURLToPath(import.meta.url))
const work = fileURLToPath(new URL('../../../data/reports/single-frame-holdout/', import.meta.url))
const manifest = JSON.parse(await fs.readFile(path.join(here, 'manifest.json'), 'utf8'))
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const sources = path.join(work, 'sources')
const frames = path.join(work, 'frames')
await fs.mkdir(sources, { recursive: true })
await fs.mkdir(frames, { recursive: true })
for (const item of manifest) {
  const file = path.join(sources, item.id + '.source')
  let bytes = await fs.readFile(file).catch(error => {
    if (error.code !== 'ENOENT') throw error
    return null
  })
  if (!bytes) {
    bytes = execFileSync('curl', ['--fail', '--location', '--retry', '2', '--max-time', '60', '--silent', '--show-error', item.download_url], { maxBuffer: 8 * 1024 * 1024 })
  }
  if (sha(bytes) !== item.source_sha256) throw new Error(`Source hash mismatch: ${item.id}`)
  await fs.writeFile(file, bytes)
  const crop = item.crop_width_fraction ? `crop=iw*${item.crop_width_fraction}:ih:0:0,` : ''
  const jpeg = execFileSync(process.env.FFMPEG || 'ffmpeg', [
    '-nostdin', '-loglevel', 'error', '-i', file, '-frames:v', '1',
    '-vf', crop + 'scale=480:-1', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', 'pipe:1'
  ])
  if (sha(jpeg) !== item.sha256) throw new Error(`JPEG hash mismatch: ${item.id}`)
  await fs.writeFile(path.join(frames, item.id + '.jpg'), jpeg)
}
console.log(`${manifest.length} normalized images verified`)
