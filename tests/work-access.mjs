import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { previews } from '../src/scripts/score.ts'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const base = process.env.URL || 'http://127.0.0.1:4322/'
  const frame = () =>
    page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  page.setDefaultTimeout(3000)
  for (const i of previews.keys()) {
    await page.goto(base + '?work=' + i, { waitUntil: 'networkidle' })
    const scene = page.locator('.work').nth(i)
    assert(await scene.isVisible())
    const beats = scene.locator('.beats button')
    for (let k = 0; k < 3; k++) {
      await beats.nth(k).focus()
      await page.keyboard.press('Enter')
      await frame()
      assert.equal(await beats.nth(k).getAttribute('aria-current'), 'step')
      assert.equal(await page.locator('#detail[open]').count(), 0)
    }
    if (i === 0) {
      const hit = scene.locator('rect[data-preview="next"]')
      for (const k of [0, 1, 2]) {
        await hit.tap()
        await frame()
        assert.equal(await beats.nth(k).getAttribute('aria-current'), 'step')
      }
    }
    const pos = await page.evaluate(() => scrollY)
    await scene.locator('.primary').tap()
    await page.waitForSelector('#detail[open] .case')
    await page.goBack()
    await page.waitForSelector('#detail[open]', { state: 'hidden' })
    await frame()
    assert.equal(pos, await page.evaluate(() => scrollY))
    assert.equal(await beats.nth(2).getAttribute('aria-current'), 'step')
    console.log(i, 'Direct entry, keyboard, reduced motion, mobile case return passed')
  }
} finally {
  await browser.close()
}
