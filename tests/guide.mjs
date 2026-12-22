import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { readFile, mkdir } from 'node:fs/promises'
import { person, projects } from '../src/content.ts'
const dir = process.env.DIR || 'tmp/pip'
const url = process.env.URL || 'http://127.0.0.1:4322/'
await mkdir(dir, { recursive: true })
const b = await chromium.launch({ channel: 'chrome' })
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 568],
    [844, 390],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, hasTouch: width < 850 })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(4000)
    const shot = (key) =>
      p.screenshot({ path: dir + '/' + width + 'x' + height + '-' + key + '.jpg', quality: 92 })
    const send = async (q) => {
      await p.fill('#pip-query', q)
      await p.press('#pip-query', 'Enter')
      return p.locator('#pip-log p').last().innerText()
    }
    const pdf = async (locator) => {
      const event = p.waitForEvent('download')
      await locator.click()
      const download = await event
      assert.equal(download.suggestedFilename(), person.resume.slice(1))
      assert((await readFile(await download.path())).equals(await readFile('public' + person.resume)))
    }
    await p.goto(url, { waitUntil: 'networkidle' })
    await shot('home')
    if (width === 1440) await pdf(p.locator('header .cv'))
    else {
      await p.click('#menu')
      await pdf(p.locator('.shortcuts [download]'))
      await p.keyboard.press('Escape')
    }
    await p.click('#pip-launch')
    await shot('welcome')
    assert.match(await send('Who is Darshan?'), /Surat/)
    assert.match(await send('What is his stack?'), /Python/)
    await shot('chat')
    assert.match(await send('Where can I download Traxpend?'), /Google Play/)
    assert.match(await send('How does it sync offline?'), /request ID/)
    assert.match(await send('I want to hire Darshan'), /gmail/)
    assert.match(await send('Can I download his résumé?'), /résumé/)
    await pdf(p.locator('#pip-log a[download]').last())
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(() => document.activeElement.id), 'pip-launch')
    await p.click('header [data-section="5"]')
    await p.waitForSelector('[data-project="0"]:visible')
    assert.match(await p.locator('#pip-line').innerText(), /mic/)
    for (const i of [0, 1]) {
      await p.locator('#projects button').nth(i).click()
      await p.locator('[data-project="' + i + '"] .primary').click()
      await p.waitForSelector('#detail[open] .case')
      if (i === 0) {
        await p.locator('.real-app img').evaluate((img) => img.decode())
        for (const [, href] of projects[i].links)
          assert.equal(
            await p
              .locator('.casehero .links a')
              .evaluateAll((as, url) => as.some((a) => a.href === url), href),
            true,
          )
      }
      await shot('case' + i)
      await p.click('#pip-launch')
      assert.match(await p.locator('#pip-log p').last().innerText(), new RegExp(projects[i].title))
      await p.locator('#pip-prompts button').first().click()
      await shot('ask' + i)
      await p.keyboard.press('Escape')
      assert.equal(await p.locator('#detail[open]').count(), 1)
      await p.click('.casehero a[href="#part-0"]')
      await p.locator('.lab').evaluate((n) => n.scrollIntoView({ block: 'center' }))
      await p.locator('.lab input').focus()
      await p.keyboard.press('Home')
      if (!i) {
        await p.click('[data-pay]')
        assert.match(await p.locator('.lab-total').innerText(), /500/)
      } else assert.match(await p.locator('.lab-total').innerText(), /12,500.*2,500 above/)
      await shot('lab' + i)
      await p.keyboard.press('Escape')
      await p.waitForSelector('#detail[open]', { state: 'hidden' })
      assert.equal(await p.locator('#guide:not(.compact)').count(), 1)
    }
    await p.goto(url + 'quick/', { waitUntil: 'networkidle' })
    await pdf(p.locator('.profile nav [download]'))
    await p.goto(url + 'resume/', { waitUntil: 'networkidle' })
    await pdf(p.locator('.profile nav [download]'))
    await p.goto(url + 'work/traxpend/', { waitUntil: 'networkidle' })
    await p.click('#pip-launch')
    await p.keyboard.press('Escape')
    await p.waitForSelector('#pip-chat', { state: 'hidden' })
    assert.match(p.url(), /work\/traxpend/)
    assert.deepEqual(errors, [])
    console.log(width, height, 'chat, direct project, guides, PDF, labs passed')
    await p.close()
  }
} finally {
  await b.close()
}
