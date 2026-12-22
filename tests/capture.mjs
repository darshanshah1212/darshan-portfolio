import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
const b = await chromium.launch({ channel: 'chrome' })
const page = await b.newPage()
page.on('pageerror', console.error)
page.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text().slice(0, 600))
})
const url = process.env.URL || 'http://127.0.0.1:4321/'
const dir = process.env.DIR || 'tmp'
await mkdir(dir, { recursive: true })
for (let size of (process.env.SIZES || '1440x900,390x844').split(',')) {
  const [width, height] = size.split('x').map(Number)
  await page.setViewportSize({ width, height })
  await page.goto(url, { waitUntil: 'networkidle' })
  console.log(
    size,
    await page.title(),
    await page.evaluate(() => [
      document.documentElement.scrollHeight,
      document.querySelector('canvas')?.width,
    ]),
  )
  for (let p of process.argv.slice(2)) {
    await page.evaluate(
      (t) => scrollTo(0, ((document.documentElement.scrollHeight - innerHeight) * t) / 100),
      Number(p),
    )
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    await page.screenshot({ path: dir + '/' + size + '-' + p + '.jpg', quality: 90 })
  }
}
await b.close()
