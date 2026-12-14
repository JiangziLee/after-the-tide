import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { fresh, story, key, solution, solve, ticket } from '../src/game.ts'
const dir = '.playtest/touch'
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
  })
  const session = await page.context().newCDPSession(page)
  const errors = []
  page.on('pageerror', (err) => {
    errors.push(err)
    console.error(err)
  })
  page.setDefaultTimeout(11000)
  await page.goto(
    process.env.GAME_URL || pathToFileURL(resolve('dist-last-ferry/Last-Ferry.html')).href,
  )
  const wait = (ms = 750) => page.waitForTimeout(ms)
  const tap = (a) =>
    page
      .locator('button[data-a="' + a + '"]:visible')
      .first()
      .tap()
  const take = async (name) => {
    await wait()
    await page.screenshot({ path: dir + '/' + name + '.png' })
  }
  const touch = (type, ...pts) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: pts.map(([x, y], id) => ({ x, y, id: id + 1 })),
    })
  const two = async (a, b, c, d) => {
    await touch('touchStart', a, b)
    for (let j = 1; j <= 5; j++) {
      const mix = (u, v) => u.map((x, k) => x + ((v[k] - x) * j) / 5)
      await touch('touchMove', mix(a, c), mix(b, d))
    }
    await touch('touchEnd')
    await wait(420)
  }
  const gap = () =>
    page.evaluate(() => {
      const x = (p) =>
        Number.parseFloat(document.querySelector('[data-a="visit:' + p + '"]').style.left)
      return x('pine') - x('rock')
    })
  const orientation = () => page.locator('#needle').evaluate((el) => el.style.transform)
  const check = async () =>
    page.evaluate(() => ({
      overflow: [...document.querySelectorAll('.paper, .answer, .lex, header, footer')]
        .filter((e) => e.scrollWidth > e.clientWidth + 2)
        .map((e) => e.className || e.tagName),
      scale: window.visualViewport.scale,
      modal: !!document.querySelector('.paper'),
    }))
  const clear = async () => assert.deepEqual(await check(), { overflow: [], scale: 1, modal: false })
  await page.waitForSelector('[data-a="visit:rock"]')
  await wait(1250)
  await take('open')
  await clear()
  const start = await gap(),
    initial = await orientation()
  await two([146, 410], [244, 410], [123, 410], [267, 410])
  const bigger = await gap()
  console.log('Pinch spacing', start, bigger)
  assert.ok(bigger > start * 1.18)
  await clear()
  assert.equal(await orientation(), initial)
  await two([123, 410], [267, 410], [146, 410], [244, 410])
  assert.ok(Math.abs((await gap()) - start) < 4)
  const left = async () =>
    parseFloat(await page.locator('button[data-a="visit:rock"]').evaluate((el) => el.style.left))
  const x = await left()
  await two([146, 430], [244, 430], [170, 466], [268, 466])
  assert.ok(Math.abs((await left()) - x - 24) <= 3)
  await clear()
  const pin = await page.locator('button[data-a="visit:rock"]').boundingBox()
  const pt = [pin.x + pin.width / 2, pin.y + pin.height / 2]
  await two(pt, [pt[0] + 74, pt[1]], [pt[0] - 15, pt[1]], [pt[0] + 89, pt[1]])
  await clear()
  await touch('touchStart', [170, 405], [225, 405])
  await touch('touchCancel')
  await touch('touchStart', [195, 395])
  await touch('touchMove', [238, 395])
  await touch('touchEnd')
  await wait()
  assert.notEqual(await orientation(), initial)
  await clear()
  await tap('reset')
  await wait()
  await tap('visit:rock')
  await take('detail')
  assert.equal(await page.locator('.view-rock').count(), 1)
  await tap('next')
  await tap('next')
  assert.deepEqual((await check()).overflow, [])
  for (const word of ['LO', 'KA', 'MI']) await tap('pick:' + word)
  await tap('solve')
  await tap('close')
  await page.reload()
  await page.waitForSelector('[data-a="visit:span"]')
  await page.setViewportSize({ width: 844, height: 390 })
  await take('landscape')
  await clear()
  await tap('goal')
  await take('wide-detail')
  await tap('close')
  console.log('Gesture, tap and orientation checks passed')
  // Navigate to crowded late-game views without modifying a real player's save.
  const s = fresh()
  async function load(name) {
    await page.evaluate(([k, json]) => localStorage.setItem(k, json), [key, JSON.stringify(s)])
    await page.reload()
    await page.waitForSelector('.goal')
    await take(name)
  }
  await page.setViewportSize({ width: 360, height: 740 })
  for (let i = 0; i < story.length; i++) {
    s.visited[i] = story[i].traces.map((c) => c[0])
    if (i === 4) s.tide = 3
    if (i === 5) s.traced = true
    if (i === 7) {
      s.gate = 'throat'
      await load('step8')
      await tap('goal')
      await take('rule')
      assert.deepEqual((await check()).overflow, [])
    }
    if (i === 8) {
      await load('stamps')
      for (const p of ticket) await tap('visit:' + p)
      await page.waitForSelector('.view-desk')
      s.stamp = ticket
    }
    if (i === 9) {
      await load('alignment')
      s.aligned = true
      s.port = 'west'
      await load('aligned')
      await tap('goal')
      await take('final')
      assert.deepEqual((await check()).overflow, [])
    }
    s.drafts[i] = solution(i)
    assert.equal(solve(s), '')
  }
  await load('end')
  await clear()
  await tap('notes')
  await take('notes')
  assert.deepEqual((await check()).overflow, [])
  assert.deepEqual(errors, [])
  console.log('Mobile late-game layout checks passed')
} finally {
  await browser.close()
}
