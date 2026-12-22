import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const folder = process.env.DIR || 'review/motion'
await mkdir(folder, { recursive: true })
await page.goto(process.env.URL || 'http://127.0.0.1:4322/', { waitUntil: 'networkidle' })

// Sample actual scroll positions. Video files are review material only.
async function record(name, fps, frames, progress, quality, crf) {
  const video = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-c:v',
      'mjpeg',
      '-i',
      '-',
      '-an',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      String(crf),
      '-threads',
      '3',
      '-movflags',
      '+faststart',
      folder + '/' + name + '.mp4',
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const done = once(video, 'close')
  for (let i = 0; i < frames; i++) {
    await page.evaluate(async (n) => {
      scrollTo(0, ((document.documentElement.scrollHeight - innerHeight) * n) / 100)
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    }, progress(i))
    const frame = await page.screenshot({ type: 'jpeg', quality })
    if (!video.stdin.write(frame)) await once(video.stdin, 'drain')
  }
  video.stdin.end()
  const [status] = await done
  if (status !== 0) throw new Error('Video encoding failed for ' + name)
  console.log('Recorded', name)
}
try {
  if (process.argv.includes('--tools')) {
    await record('workflow', 30, 360, (i) => Math.min(59.5, 43.8 + i / 21), 94, 16)
  } else if (process.argv.includes('--work')) {
    await record('projects', 30, 540, (i) => 72 + Math.max(0, Math.min(21.5, (i - 6) / 24)), 94, 16)
  } else {
    await record('scroll', 30, 630, (i) => Math.min(100, Math.max(0, (i - 12) / 6)), 93, 17)
    await record(
      'flight',
      60,
      360,
      (i) => (10.4 * (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, (i - 12) / 328))))) / 2,
      94,
      16,
    )
  }
} finally {
  await browser.close()
}
