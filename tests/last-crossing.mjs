// Exercise loading a save just before departure without touching any player's profile.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { fresh, story, solution, solve, FINAL, ticket, key } from '../src/game.ts'
const s = fresh()
for (let i = 0; i < story.length; i++) {
  s.visited[i] = story[i].traces.map((c) => c[0])
  s.drafts[i] = solution(i)
  if (i === 4) s.tide = 3
  if (i === 5) s.traced = true
  if (i === 7) s.gate = 'throat'
  if (i === 8) s.stamp = ticket
  if (i === FINAL) {
    s.aligned = true
    s.port = 'west'
    break
  }
  assert.equal(solve(s), '')
}
const dir = '.playtest/ferry'
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  await page.goto(pathToFileURL(resolve('dist-last-ferry/Last-Ferry.html')).href)
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify(s)])
  await page.reload()
  await page.click('[data-a=goal]')
  // Capture even cues shorter than a polling interval on software WebGL.
  await page.evaluate(() => {
    window.cues = []
    new MutationObserver(() => {
      const text = document.querySelector('.sailing')?.textContent
      if (text && !window.cues.includes(text)) window.cues.push(text)
    }).observe(document.querySelector('#hud'), { childList: true, subtree: true })
  })
  await page.click('[data-a=solve]')
  await page.waitForTimeout(1520)
  await page.screenshot({ path: dir + '/relay.png' })
  await page.waitForTimeout(3030)
  await page.screenshot({ path: dir + '/arrival.png' })
  await page.waitForSelector('.view-ending')
  const cues = await page.evaluate(() => window.cues)
  console.log(cues)
  assert.deepEqual(
    cues.map((c) => c.split('　')[0]),
    ['赤釉台', '潮门', '礁上瞭塔', '末班渡船'],
  )
  await page.reload()
  await page.waitForSelector('[data-a=era]')
  assert.deepEqual(errors, [])
  console.log('Saved crossing and signal relay passed')
} finally {
  await browser.close()
}
