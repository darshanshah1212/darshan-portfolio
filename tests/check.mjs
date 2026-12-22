import { chromium } from 'playwright-core'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import {
  marks,
  cuts,
  seeks,
  works,
  previews,
  transitionSpan,
  toolStops,
  processStops,
} from '../src/scripts/score.ts'
const base = process.env.URL || 'http://127.0.0.1:4322/'
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
const dir = process.env.DIR || 'tmp/results'
await mkdir(dir, { recursive: true })
const capture = process.env.FULL === '1'
async function pageFor(options = {}) {
  const page = await browser.newPage(options)
  page.setDefaultTimeout(3500)
  page.on('pageerror', (e) => errors.push(e.message))
  return page
}
const frame = (page) =>
  page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))))
const progress = (page) =>
  page.evaluate(() => (100 * scrollY) / (document.documentElement.scrollHeight - innerHeight))
const go = async (page, n) => {
  await page.evaluate(
    (p) => scrollTo(0, ((document.documentElement.scrollHeight - innerHeight) * p) / 100),
    n,
  )
  await frame(page)
}
async function shot(page, size, key) {
  await page.screenshot({ path: dir + '/' + size + '-' + key + '.jpg', quality: 89 })
}
const transitions = [
  ...cuts.map(transitionSpan),
  ...previews.flatMap(([a, b, c]) => [
    [a, b],
    [b, c],
  ]),
  [0, 16],
  [16, 64],
  [64, 71],
  [71, 76],
  ...[
    17,
    20.5,
    ...[toolStops, processStops].flatMap((stops) => stops.slice(1).map((v, i) => (v + stops[i]) / 2)),
  ].map((n) => [n - 0.94, n + 0.94]),
  [29, 30.8],
  [33, 34.8],
  [37, 38.8],
  [91, 98],
]
const samples = [
  ...new Set(
    transitions.flatMap(([a, b]) => [0.25, 0.5, 0.75].map((k) => Number((a + (b - a) * k).toFixed(3)))),
  ),
].sort((a, b) => a - b)
async function checkLayout(page, n) {
  const issues = await page.evaluate(() => {
    const issues = [],
      s = document.querySelector('#stage').getBoundingClientRect()
    if (s.top || s.left || s.width !== innerWidth || s.height !== innerHeight) issues.push('stage')
    const elements = [
      ...document.querySelectorAll(
        '.scene:not([inert]) h2,.scene:not([inert]) p,.scene:not([inert]) .pill, #projects:not([inert]) button, header nav a, .scene:not([inert]) h3',
      ),
    ]
    const rects = elements
      .filter((el) => el.getBoundingClientRect().height > 0)
      .map((n) => n.getBoundingClientRect())
    rects.forEach((r, i) => {
      if (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight || r.top < 0)
        issues.push('bounds ' + elements[i].textContent)
      for (let j = 0; j < i; j++) {
        const q = rects[j]
        if (r.top < q.bottom - 1 && r.bottom > q.top + 1 && r.left < q.right - 1 && r.right > q.left + 1)
          issues.push('overlap ' + elements[i].textContent + ' + ' + elements[j].textContent)
      }
    })
    return issues
  })
  if (issues.length) errors.push([page.viewportSize(), n, ...issues])
}
try {
  for (const [width, height] of [
    [1440, 900],
    [1280, 720],
    [390, 844],
    [360, 800],
    [844, 390],
  ]) {
    const size = width + 'x' + height
    const page = await pageFor({ viewport: { width, height }, hasTouch: width < 900 })
    await page.goto(base, { waitUntil: 'networkidle' })
    const seek = (n) => go(page, n)
    const save = (k) => shot(page, size, k)
    assert(await page.locator('#landscape').evaluate((c) => c.complete && c.naturalWidth > 1000))
    for (const [name, p] of Object.entries(marks)) {
      await seek(p)
      if (capture) await save(String(p).padStart(5, '0') + '-' + name)
      await checkLayout(page, p)
      if (p < 72) assert.equal(await page.locator('.work:visible').count(), 0)
    }
    console.log(size, 'labels')
    // Verify real browser motion through reading holds, without exposing a canvas edge.
    const pose = () =>
      page.locator('#landscape').evaluate((img) => {
        const r = img.getBoundingClientRect()
        return {
          matrix: getComputedStyle(img).transform,
          trees: getComputedStyle(document.querySelector('#trees')).transform,
          flock: getComputedStyle(document.querySelector('#flight')).transform,
          wings: Array.from(document.querySelectorAll('.bird path'), (el) => el.getAttribute('d')),
          covers: r.left <= 0.01 && r.right >= innerWidth - 0.01 && r.bottom >= innerHeight - 0.01,
        }
      })
    for (const p of [2, 16, 23, 32, 47, 53, 62, 69, 74, 81, 89, 95]) {
      await seek(p)
      const a = await pose()
      assert(a.covers, 'landscape bounds at ' + p)
      await seek(p + 0.4)
      const moved = await pose()
      assert.notEqual(moved.matrix, a.matrix)
      assert.notEqual(moved.trees, a.trees)
      assert.notEqual(moved.flock, a.flock)
      assert.notDeepEqual(moved.wings, a.wings)
      if (p === 2) {
        const tx = (m) => Number(m.split(',')[4])
        assert(Math.abs(tx(moved.trees) - tx(a.trees)) > Math.abs(tx(moved.matrix) - tx(a.matrix)))
      }
      await seek(p)
      assert.deepEqual(await pose(), a, 'landscape reversal at ' + p)
    }
    await seek(98)
    const end = await pose()
    await seek(100)
    assert.deepEqual(await pose(), end)
    console.log(size, 'landscape motion and reversal')

    if (capture && width !== 844) {
      for (let i = 0; i < samples.length; i++) {
        await seek(samples[i])
        await save('transition-' + String(i).padStart(3, '0'))
        if (samples[i] < 72) assert.equal(await page.locator('.work:visible').count(), 0)
      }
      await writeFile(dir + '/positions.json', JSON.stringify(samples))
      console.log(size, samples.length, 'transition frames')
    }
    await page.click('header [data-section="1"]')
    for (let i = 0; i < 3; i++) {
      await page.locator('.service').nth(i).click()
      await frame(page)
      assert.equal(await page.locator('.service').nth(i).getAttribute('aria-pressed'), 'true')
      assert.equal(
        await page
          .locator('.plate')
          .nth(i)
          .evaluate((n) => getComputedStyle(n).opacity),
        '1',
      )
    }
    await page.click('.discuss')
    await frame(page)
    assert.equal(await progress(page), 100)
    await page.click('header [data-section="5"]')
    await frame(page)
    assert(Math.abs((await progress(page)) - works[0]) < 0.05)
    await page.click('header .hire a')
    await frame(page)
    assert.equal(await progress(page), 100)
    for (const [i, p] of seeks.entries()) {
      await page.click('#menu')
      await page.locator('#chapters nav button').nth(i).click()
      await frame(page)
      assert(Math.abs((await progress(page)) - p) < 0.05, 'chapter ' + p)
    }
    await page.click('#replay')
    await frame(page)
    assert.equal(await progress(page), 0)
    await page.mouse.wheel(0, 32)
    await page.waitForFunction(() => scrollY > 0)
    assert((await progress(page)) < 1)
    await page.keyboard.press('PageDown')
    await page.waitForTimeout(360)
    assert((await progress(page)) > 1)
    await seek(71.95)
    assert.equal(await page.locator('.work:visible').count(), 0)
    await seek(works[0])
    for (const [i, p] of works.entries()) {
      const card = page.locator('[data-project="' + i + '"]')
      await page.locator('#projects button').nth(i).click()
      await frame(page)
      assert(Math.abs((await progress(page)) - p) < 0.05)
      // Direct controls and scroll must produce the same sample state.
      const buttons = page.locator('.work').nth(i).locator('.beats button')
      const drawing = card.locator('.app-drawing')
      const state = () => drawing.evaluate((n) => n.outerHTML)
      for (const j of [1, 2, 0]) {
        const stop = previews[i][j]
        if (width === 1440 || width === 390) {
          if (width === 390) await buttons.nth(j).tap()
          else await buttons.nth(j).click()
          await page.waitForFunction(
            (t) =>
              Math.abs(scrollY - ((document.documentElement.scrollHeight - innerHeight) * t) / 100) <=
              0.6,
            stop,
          )
          await frame(page)
        } else await seek(stop)
        assert.equal(await buttons.nth(j).getAttribute('aria-current'), 'step')
        assert.equal(await page.locator('#detail[open]').count(), 0)
        const text = async (s) => drawing.locator(s).textContent()
        if (i === 0) assert.equal(await text('.save-label'), ['Review split', 'Save split', 'Synced'][j])
        if (i === 1) assert.equal(await text('.roas'), ['—', '0.75×', '1.25×'][j])
        if (i === 2) {
          assert.equal(await text('.answered'), ['0/10', '5/10', '10/10'][j])
          assert.equal(
            await drawing.locator('.completion').evaluate((n) => getComputedStyle(n).strokeDashoffset),
            [10, 5, 0][j] + 'px',
          )
        }
        if (i === 3)
          assert.equal(
            await drawing.locator('.received').evaluate((n) => getComputedStyle(n).opacity),
            j === 2 ? '1' : '0',
          )
      }
      if (width === 1440 || width === 390) {
        const direct = drawing.locator(
          [
            'rect[data-preview="next"]',
            '[data-preview="2"]',
            '[data-preview="2"]',
            '[data-preview="send"]',
          ][i],
        )
        if (width === 390) await direct.tap()
        else await direct.click()
        const target = i === 0 ? 1 : 2
        await page.waitForFunction(
          (t) =>
            Math.abs(scrollY - ((document.documentElement.scrollHeight - innerHeight) * t) / 100) < 0.6,
          previews[i][target],
        )
        await frame(page)
        assert.equal(await buttons.nth(target).getAttribute('aria-current'), 'step')
        assert.equal(await page.locator('#detail[open]').count(), 0)
        const k = previews[i][1] + 0.54
        await seek(k)
        const sample = await state()
        await page.waitForTimeout(90)
        assert.equal(await state(), sample)
        await seek(k + 0.64)
        assert.notEqual(await state(), sample)
        await seek(k)
        assert.equal(await state(), sample)
      }
      await seek(p + 0.2)
      const before = await page.evaluate(() => scrollY)
      assert.equal(await card.locator('.mock').evaluate((n) => getComputedStyle(n).maskImage), 'none')
      await card.focus()
      await page.keyboard.press('Enter')
      await page.waitForSelector('dialog[open] .case')
      assert.equal(await page.locator('.case section').count(), 9)
      if (capture) await save('detail-' + i)
      assert.equal(await page.locator('#detail').evaluate((d) => d.scrollWidth <= d.clientWidth), true)
      if (width === 1440)
        for (let j = 0; j < 9; j++) {
          await page.locator('.case nav a').nth(j).click()
          assert.equal(await page.evaluate(() => document.activeElement.id), 'part-' + j)
        }
      await page.locator('.case nav a').nth(7).click()
      const output = () => page.locator('output').innerText()
      if (i === 0) {
        for (let k = 1; k <= 3; k++) {
          await page.click('[data-retry]')
          assert.match(await output(), new RegExp(k + ' requests? · 1 expense'))
        }
        await page.click('[data-reset]')
        assert.match(await output(), /0 requests/)
      } else if (i === 1) {
        for (const [n, result] of [
          ['900', '0.75×'],
          ['1500', '1.25×'],
          ['', 'unavailable'],
        ]) {
          await page.click('[data-revenue="' + n + '"]')
          assert((await output()).includes(result))
        }
      } else if (i === 2) {
        await page.click('[data-switch]')
        await page.click('[data-exam]')
        await page.click('[data-exam]')
        assert.match(await output(), /9\/10.*review: 1/)
      } else {
        for (let j = 0; j < 3; j++) await page.click('[data-send]')
        assert.match(await output(), /Delivered/)
      }
      if (capture) await save('demo-' + i)
      if (i === 0) await page.goBack()
      else if (i === 1) await page.keyboard.press('Escape')
      else await page.click('.close')
      await page.waitForSelector('#detail', { state: 'hidden' })
      await frame(page)
      assert.equal(await page.evaluate(() => scrollY), before)
      assert.equal(await page.evaluate(() => document.activeElement.dataset.project), String(i))
    }
    console.log(size, 'navigation, cases, demos, focus, Back, Escape')
    if (width === 1440) {
      for (const p of [0, 5.4, 9.8, 14.5, 24.9, 31, 38.3, 46.1, 58.2, 71.5, 76.8, 87, 96, 100]) {
        await seek(p)
        const view = () =>
          page.evaluate(() =>
            Array.from(document.querySelectorAll('#stage *'))
              .filter((n) => getComputedStyle(n).visibility === 'visible')
              .map((n) => [getComputedStyle(n).transform, getComputedStyle(n).opacity]),
          )
        const resting = await view()
        const initial = await page.screenshot()
        await page.waitForTimeout(100)
        assert(initial.equals(await page.screenshot()), 'freeze ' + p)
        await seek(p + 4)
        await seek(p)
        assert.deepEqual(await view(), resting)
        const reverse = await page.screenshot()
        if (!initial.equals(reverse)) {
          const pixels = async (data) => sharp(data).raw().toBuffer()
          const a = await pixels(initial),
            z = await pixels(reverse)
          let diff = 0,
            max = 0,
            sum = 0
          for (let k = 0; k < a.length; k++) {
            const d = Math.abs(a[k] - z[k])
            if (d > 0) {
              sum += d
              diff++
              max = Math.max(max, d)
            }
          }
          console.log('Reversal raster deltas', p, diff, 'of', a.length, 'channels, max', max)
          if (max > 12 || sum / a.length > 0.025) {
            await writeFile('tmp/' + p + '-first.png', initial)
            await writeFile('tmp/' + p + '-second.png', reverse)
            errors.push(['reverse', p, sum / a.length, max])
          }
        }
      }
      await page.evaluate(async () => {
        for (const p of [1, 0.3, 0.92, 0.16, 0.51, 0.79, 0.45, 0.1]) {
          scrollTo(0, p * (document.documentElement.scrollHeight - innerHeight))
          await new Promise(requestAnimationFrame)
        }
      })
      await seek(40)
      assert.match(await page.locator('.scene:visible h3').innerText(), /3 AM/)
      const y = await page.evaluate(() => scrollY)
      await page.reload({ waitUntil: 'networkidle' })
      assert.equal(await page.evaluate(() => scrollY), y, 'reload')
      await page.setViewportSize({ width: 390, height: 844 })
      await page.waitForTimeout(450)
      assert(Math.abs((await progress(page)) - 40) < 0.1, 'resize ' + (await progress(page)))
      await page.setViewportSize({ width: 844, height: 390 })
      await page.waitForTimeout(450)
      assert(Math.abs((await progress(page)) - 40) < 0.1, 'landscape ' + (await progress(page)))
      console.log('freeze, reversal, rapid seeking, reload, resize')
    }
    if (width === 1440 || width === 390) {
      for (const route of [
        'quick',
        'resume',
        'work/traxpend',
        'work/revenue-sensor',
        'work/interview-portal',
        'work/messaging',
      ]) {
        await page.goto(base + route + '/', { waitUntil: 'load' })
        if (capture) await save('page-' + route.replace('/', '-'))
        if (route.startsWith('work')) assert.equal(await page.locator('.case section').count(), 9)
      }
      await page.keyboard.press('Escape')
      await page.waitForURL(base)
      await page.waitForTimeout(350)
      assert(Math.abs((await progress(page)) - works[3]) < 0.1, 'direct close')
    }
    await page.close()
  }
  for (const mode of ['reduced', 'noGL', 'noJS']) {
    const page = await pageFor({
      reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
      javaScriptEnabled: mode !== 'noJS',
    })
    if (mode === 'noGL')
      await page.addInitScript(() => {
        const orig = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
          return type.startsWith('webgl') ? null : orig.call(this, type, ...rest)
        }
      })
    await page.goto(base, { waitUntil: 'networkidle' })
    if (mode !== 'noJS') {
      if (mode === 'reduced') {
        const still = () => page.locator('#landscape').evaluate((img) => getComputedStyle(img).transform)
        const start = await still()
        for (const n of [14, 26, 46, 60, 77, 97]) {
          await go(page, n)
          assert.equal(await still(), start)
        }
      }
      if (mode === 'noGL') assert.equal(await page.locator('canvas').count(), 0)
      for (const p of seeks) {
        await go(page, p)
        assert.equal(await page.locator('#home:visible,.scene:visible').count(), 1, mode + ' ' + p)
      }
    } else {
      await page.click('a[href="/quick/"]')
      assert(await page.locator('#work').isVisible())
    }
    console.log(mode)
    await page.close()
  }
  console.log('Issues', errors)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
