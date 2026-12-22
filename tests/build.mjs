import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { processStops, toolStops } from '../src/scripts/score.ts'
import { toolkit, workflow } from '../src/content.ts'
const base = process.env.URL || 'http://127.0.0.1:4322/'
const dir = process.env.DIR || 'tmp/tools'
await mkdir(dir, { recursive: true })
const b = await chromium.launch({ channel: 'chrome' })
try {
  const p = await b.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(4000)
  const frame = () =>
    p.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
  const seek = async (n) => {
    await p.evaluate(
      (v) => scrollTo(0, ((document.documentElement.scrollHeight - innerHeight) * v) / 100),
      n,
    )
    await frame()
  }
  for (const [width, height] of [
    [1440, 900],
    [1280, 720],
    [390, 844],
    [360, 800],
    [320, 568],
    [844, 390],
    [568, 320],
    [768, 1024],
    [375, 667],
    [1024, 768],
  ]) {
    await p.setViewportSize({ width, height })
    await p.goto(base)
    await p.waitForSelector('html.running')
    await p.evaluate(() => document.fonts.ready)
    const shot = (key) => p.screenshot({ path: dir + '/' + width + '-' + key + '.jpg', quality: 92 })
    await p.click('header .tools-jump')
    await frame()
    for (const [selector, stops] of [
      ['.tool-row', toolStops],
      ['.process-row', processStops],
    ]) {
      if (selector === '.process-row') await p.click('.skills .build-next')
      for (const [i, stop] of stops.entries()) {
        const row = p.locator(selector).nth(i)
        await row.focus()
        await p.keyboard.press('Enter')
        await frame()
        assert.equal(await row.getAttribute('aria-pressed'), 'true')
        assert.equal(await p.locator('.work:visible').count(), 0)
        const layout = await p.evaluate(() => {
          const rect = (q) => document.querySelector(q).getBoundingClientRect()
          const r = rect('.build:not([inert])'),
            head = rect('header'),
            bottom = rect('#pip-launch')
          return [
            r.top - head.bottom,
            bottom.top - r.bottom,
            rect('header .hire').left - rect('header nav').right,
          ]
        })
        if (layout.some((n) => n < 0)) errors.push([width, stop, layout])
        await row.evaluate((el) => el.blur())
        await shot(stop)
      }
    }
    await p.click('.workflow .build-next')
    await p.waitForSelector('#toolkit')
    assert.equal(await p.locator('#toolkit article').count(), toolkit.length + workflow.length)
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await p.evaluate(() => document.fonts.ready)
    await shot('profile')
    await p.locator('#toolkit .pill').click()
    await p.waitForSelector('.workflow:visible')
    console.log(width, 'toolkit, workflow, keyboard, quick view')
  }
  for (const [h, v] of [
    ['tools', toolStops[0]],
    ['workflow', processStops[0]],
  ]) {
    await p.goto(base + '?chapter=' + h)
    await p.waitForSelector('html.running')
    await frame()
    assert(
      Math.abs(
        (await p.evaluate(
          () => (scrollY / (document.documentElement.scrollHeight - innerHeight)) * 100,
        )) - v,
      ) < 0.05,
    )
  }
  await p.goto(base)
  await p.click('#pip-launch')
  await p.getByRole('button', { name: 'Workflow', exact: true }).click()
  await p.locator('#pip-log a[href="/?chapter=workflow"]').click()
  await p.waitForSelector('.workflow:visible')
  // Offscreen scenes can retain their transforms until they re-enter.
  const pose = () =>
    p.evaluate(() =>
      [...document.querySelectorAll('.build, .build *')]
        .filter((el) => getComputedStyle(el).visibility === 'visible')
        .map((el) => [el.style.cssText, el.getAttribute('aria-pressed')]),
    )
  for (const n of [45.6, 47.25, 49, 50.9, 51.5, 52.1, 54, 56, 58, 60.5]) {
    await seek(n)
    const state = await pose()
    await p.waitForTimeout(65)
    assert.deepEqual(await pose(), state)
    await seek(n + 3)
    await seek(n)
    assert.deepEqual(await pose(), state)
  }
  await p.emulateMedia({ reducedMotion: 'reduce' })
  for (const [selector, stops] of [
    ['.tool-row', toolStops],
    ['.process-row', processStops],
  ]) {
    for (const [i, n] of stops.entries()) {
      await seek(n)
      assert.equal(await p.locator(selector).nth(i).getAttribute('aria-pressed'), 'true')
    }
  }
  console.log(errors)
  assert.deepEqual(errors, [])
  console.log('Pip, deep links, reversal, freeze, reduced motion passed')
} finally {
  await b.close()
}
