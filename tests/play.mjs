import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const dir = '.playtest/ferry'
mkdirSync(dir, { recursive: true })
const b = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 1360, height: 850 } })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e)
    console.error(e)
  })
  p.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(msg.text())
      console.error(msg.text())
    }
  })
  p.setDefaultTimeout(12000)
  await p.goto(process.env.GAME_URL || pathToFileURL(resolve('dist-last-ferry/Last-Ferry.html')).href)
  const click = (a) =>
    p
      .locator('[data-a="' + a + '"]:visible')
      .first()
      .click()
  const shot = async (name, ms = 820) => {
    await p.waitForTimeout(ms)
    await p.screenshot({ path: dir + '/' + name + '.png' })
  }
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('after-tide:last-ferry:1')))
  const fills = async (v) => {
    for (const x of v.split(' ')) await click('pick:' + x)
  }
  await shot('start', 1400)
  await click('all')
  await shot('all', 1300)
  await click('reset')
  await click('visit:rock')
  await p.selectOption('[data-root=KA]', '树林')
  await click('notes')
  await p.selectOption('[data-root=KA]', '岩石')
  await click('close')
  await click('say:KA·LO')
  await shot('evidence')
  await click('close')
  await p.reload()
  await p.waitForSelector('[data-a=goal]')
  assert.equal((await state()).guesses.KA, '岩石')
  const solutions = [
    'LO KA MI',
    'MI TA KA',
    'RA SU AI NA',
    'NA NAI KU',
    'NAI LU',
    'T D T D',
    'ŠI DA KA DA',
    'ŠI KU RI HA',
    '',
    'MI MI DU NAI KU RI',
  ]
  for (let i = 0; i < 10; i++) {
    console.log('Investigation', i + 1)
    if (i === 2) await p.setViewportSize({ width: 1280, height: 720 })
    if (i === 6) await p.setViewportSize({ width: 1024, height: 768 })
    if (i === 8) await p.setViewportSize({ width: 1440, height: 900 })
    if (i === 9) {
      await shot('align')
      await p.mouse.move(850, 386)
      await p.mouse.down()
      await p.mouse.move(762, 386, { steps: 8 })
      await p.mouse.up()
      await p.waitForTimeout(970)
      for (let j = 0; j < 10 && !(await state()).aligned; j++) {
        await click('align')
        await p.waitForTimeout(400)
      }
      assert.ok((await state()).aligned)
    }
    if (i === 2 || i === 4 || i === 6) await shot('area' + i, 1200)
    await click('goal')
    while (await p.locator('[data-a=next]').count()) {
      if (i === 2 && (await state()).visited[i].length === 2) await shot('red')
      await click('next')
    }
    if (i === 5) {
      await p.locator('#tracing').press('End')
      await p.waitForSelector('[data-a="pick:T"]')
    }
    if (i === 7) await click('visit:shoal')
    if (i === 8) {
      await shot('ticket', 1300)
      for (const a of ['pearl', 'throat', 'watch']) await click('visit:' + a)
      await click('solve')
      assert.equal((await state()).step, 8)
      await click('undo')
      await click('undo')
      await click('undo')
      for (const a of ['ruby', 'throat', 'watch']) await click('visit:' + a)
    }
    if (i === 9) await click('port:east')
    if (i === 3) await click('say:NAI')
    if (i === 4) await click('time:1')
    if (solutions[i]) await fills(solutions[i])
    await shot('desk' + i, 240)
    if (i === 4 || i === 7 || i === 9) {
      await click('solve')
      assert.equal((await state()).step, i)
      if (i === 4) await click('time:3')
      if (i === 7) {
        await click('gate')
        await click('visit:throat')
      }
      if (i === 9) await click('port:west')
    }
    await click('solve')
    assert.equal((await state()).step, i + 1)
    if (i < 9) await click('close')
    if (i === 5) await p.reload()
  }
  await shot('signals', 2200)
  await shot('crossing', 3050)
  await p.waitForSelector('.view-ending')
  await shot('ending')
  await click('post')
  await click('close')
  await click('era')
  await shot('old')
  await p.reload()
  await click('notes')
  await shot('notes')
  await click('tab:2')
  await click('close')
  await click('help')
  await click('restart')
  await click('clear')
  assert.equal((await state()).step, 0)
  assert.deepEqual(errors, [])
  console.log('PASS: offline crossing / ten investigations / reopen / restart')
} finally {
  await b.close()
}
