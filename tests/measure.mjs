import { chromium } from 'playwright-core'
import { readFile, readdir } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.addInitScript(() => {
  window.vitals = { cls: 0 }
  for (const type of ['largest-contentful-paint', 'layout-shift', 'paint'])
    new PerformanceObserver(({ getEntries }) => {
      for (const entry of getEntries()) {
        if (type === 'layout-shift' && !entry.hadRecentInput) window.vitals.cls += entry.value
        if (type === 'largest-contentful-paint') window.vitals.lcp = entry.startTime
        if (entry.name === 'first-contentful-paint') window.vitals.fcp = entry.startTime
      }
    }).observe({ type, buffered: true })
})
await page.goto(process.env.URL || 'http://127.0.0.1:4322/', { waitUntil: 'networkidle' })
console.log(browser.version())
console.log(
  await page.evaluate(
    async ([from, to]) => {
      const step = () => new Promise(requestAnimationFrame),
        delta = []
      const travel = document.documentElement.scrollHeight - innerHeight
      scrollTo(0, travel * from)
      await step()
      let prev = await step()
      for (let i = 1; i <= 360; i++) {
        scrollTo(0, travel * (from + ((to - from) * i) / 360))
        const now = await step()
        delta.push(now - prev)
        prev = now
      }
      delta.sort((a, b) => a - b)
      return {
        ...window.vitals,
        fps: 360000 / delta.reduce((s, x) => s + x),
        median: delta[180],
        p95: delta[342],
        over33ms: delta.filter((n) => n > 33.4).length,
      }
    },
    process.argv.includes('--work') ? [0.72, 0.94] : [0, 1],
  ),
)
for (const file of await readdir('dist/_astro')) {
  if (file.endsWith('.js'))
    console.log(file, gzipSync(await readFile('dist/_astro/' + file)).length, 'bytes gzipped')
}
await browser.close()
