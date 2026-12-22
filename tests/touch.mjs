import { works, previews } from '../src/scripts/score.ts'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 2,
})
const cdp = await page.context().newCDPSession(page)
await page.goto(process.env.URL || 'http://127.0.0.1:4322/', { waitUntil: 'networkidle' })
const move = (type, y) =>
  cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 196, y }] : [] })
const data = () =>
  page.evaluate(() => [
    scrollY,
    document.querySelector('#stage').getBoundingClientRect().top,
    getComputedStyle(document.querySelector('#landscape')).transform,
  ])
async function swipe(dir) {
  const start = dir > 0 ? 600 : 200
  await move('touchStart', start)
  for (let i = 1; i <= 16; i++) {
    await move('touchMove', start - dir * i * 20)
    await page.waitForTimeout(22)
  }
  await page.waitForTimeout(180)
  await move('touchEnd')
  await page.waitForTimeout(280)
}
const a = await data()
await swipe(1)
const b = await data()
await page.waitForTimeout(220)
assert.deepEqual(await data(), b)
await swipe(-1)
const c = await data()
console.log(a, b, c)
assert.ok(b[0] > a[0] && c[0] < b[0] && b[2] !== a[2] && c[2] !== b[2])
assert.equal(b[1], 0)
await page.tap('#menu')
await page.tap(`#chapters [data-seek="${works[0]}"]`)
// The mobile card's center contains the split control. Tap that first,
// then use the labelled case-study link, as a touch visitor would.
await page.tap(`.beats [data-seek="${previews[0][1]}"]`)
await page.waitForFunction(
  (t) => Math.abs(scrollY - ((document.documentElement.scrollHeight - innerHeight) * t) / 100) < 0.6,
  previews[0][1],
)
assert.equal(await page.locator('#detail[open]').count(), 0)
assert.equal(await page.locator('.save-label').textContent(), 'Save split')
const split = await data()
await page.tap('[data-project="0"] .primary')
await page.waitForSelector('#detail[open] .case')
await page.tap('#detail .close')
await page.waitForSelector('#detail', { state: 'hidden' })
await page.waitForTimeout(120)
assert.deepEqual(await data(), split)
console.log('Touch gesture and project return OK')
await browser.close()
