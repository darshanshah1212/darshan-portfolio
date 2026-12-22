import { chromium } from 'playwright-core'
import sharp from 'sharp'
const b = await chromium.launch({ channel: 'chrome' })
const page = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 })
const base = process.env.URL || 'http://127.0.0.1:4321/'
await page.goto(base, { waitUntil: 'networkidle' })
await page.addStyleTag({ content: 'header,footer,#explore,astro-dev-toolbar{display:none!important}' })
await sharp(await page.screenshot())
  .resize(1200, 630, { position: 'bottom' })
  .jpeg({ quality: 93 })
  .toFile('public/cover.jpg')
await page.goto(base + 'resume/', { waitUntil: 'networkidle' })
await page.pdf({ path: 'tmp/resume.pdf', preferCSSPageSize: true, printBackground: true })
await b.close()
