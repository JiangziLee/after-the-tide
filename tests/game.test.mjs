import test from 'node:test'
import assert from 'node:assert/strict'
import {
  fresh,
  solve,
  restore,
  known,
  story,
  sites,
  places,
  modern,
  ipa,
  roots,
  solution,
  levels,
  stamps,
  ticket,
  gateChoices,
  bearing,
  delta,
  FINAL,
} from '../src/game.ts'
import { utterance } from '../src/speech.ts'
import { script } from '../src/art.ts'
function ready(step) {
  const s = fresh()
  s.step = step
  s.visited[step] = story[step].traces.map((t) => t[0])
  s.drafts[step] = solution(step)
  return s
}
test('every anchored word has a lesson; pools and glyphs cover answers', () => {
  assert.equal(roots.length, 18)
  assert.deepEqual(
    story.flatMap((x) => x.learn),
    roots,
  )
  assert.equal(places.length, 21)
  for (const row of story.flatMap((t) => t.lines)) {
    for (const key of row.correct) assert.ok(row.keys.includes(key))
    for (const g of row.keys) assert.doesNotMatch(script(g), /M3 24H17/)
  }
  const stops = new Set(story.flatMap((t) => [...t.traces.map((c) => c[0]), t.desk]))
  assert.deepEqual(new Set(places), stops)
})
test('a written dot is not an intervening consonant', () => {
  for (const [source, target] of Object.entries({
    'KA·TA': 'KA·DA',
    'RIN·TA': 'RIN·TA',
    TU: 'TU',
    'KI·TA': 'ŠI·DA',
    'KI·KU': 'ŠI·KU',
    'MI·TU': 'MI·DU',
    'KA·LO': 'KA·LO',
  })) {
    assert.equal(modern(source), target)
  }
  assert.equal(ipa('NAI·KU'), 'nai̯.ku')
  assert.equal(ipa('ŠI·DA'), 'ʃi.da')
})
test('all readings playable offline, with a distinct off-glide', () => {
  for (const w of [...roots, ...story.flatMap((t) => t.traces.map((c) => c[1]).filter(Boolean))]) {
    const u = utterance(w)
    assert.ok(
      u.length > 1000 &&
        u.every((v) => Number.isFinite(v) && Math.abs(v) < 1) &&
        u.some((v) => Math.abs(v) > 0.1),
    )
  }
  assert.ok(utterance('NAI').length > utterance('NA').length)
})
test('missing evidence blocks all stages including the final crossing', () => {
  for (let i = 0; i <= FINAL; i++) {
    const s = ready(i)
    s.visited[i].pop()
    s.aligned = true
    assert.ok(solve(s))
    assert.equal(s.step, i)
  }
})
test('water must be falling, not just at the right level', () => {
  const valid = levels.map((_, i) => {
    const s = ready(4)
    s.tide = i
    return !solve(s)
  })
  assert.deepEqual(valid, [false, false, false, true, false, false])
})
test('overlay, channel choice, and unique outgoing ticket', () => {
  const s = ready(5)
  assert.ok(solve(s))
  s.traced = true
  assert.equal(solve(s), '')
  assert.deepEqual(
    gateChoices.filter((p) => {
      const g = ready(7)
      g.gate = p
      return !solve(g)
    }),
    ['throat'],
  )
  const routes = []
  for (const a of stamps)
    for (const b of stamps)
      for (const c of stamps) {
        const s = ready(8)
        s.stamp = [a, b, c]
        if (!solve(s)) routes.push(s.stamp)
      }
  assert.deepEqual(routes, [ticket])
})
test('only one combination of harbour, register and call is valid', () => {
  const valid = [],
    s = ready(FINAL)
  s.port = 'west'
  assert.ok(solve(s))
  const options = story[FINAL].lines.flatMap((r) => r.correct.map(() => r.keys))
  function walk(path) {
    if (path.length < options.length) {
      for (const g of options[path.length]) walk([...path, g])
      return
    }
    for (const port of ['west', 'east']) {
      const a = { ...s, drafts: [...s.drafts], aligned: true, port }
      a.drafts[FINAL] = path
      if (!solve(a)) valid.push([port, ...path])
    }
  }
  walk([])
  assert.deepEqual(valid, [['west', 'MI', 'MI', 'DU', 'NAI', 'KU', 'RI']])
  const pos = (p) => sites[p].x * Math.cos(bearing) - sites[p].z * Math.sin(bearing)
  assert.ok(
    Math.abs(pos('west') - pos('rock')) < 0.001 &&
      pos('light') > pos('west') &&
      pos('east') > pos('light'),
  )
  assert.ok(Math.abs(delta(bearing + 2 * Math.PI)) < 1e-7)
})
test('reload after every investigation and preserve only known words', () => {
  let s = fresh()
  assert.deepEqual(known(s), [])
  for (let i = 0; i < story.length; i++) {
    s.visited[i] = story[i].traces.map((c) => c[0])
    s.drafts[i] = solution(i)
    if (i === 4) s.tide = 3
    if (i === 5) s.traced = true
    if (i === 7) s.gate = 'throat'
    if (i === 8) s.stamp = ticket
    if (i === 9) {
      s.aligned = true
      s.port = 'west'
    }
    assert.equal(solve(s), '')
    s = restore(JSON.stringify(s))
    assert.equal(s.step, i + 1)
    assert.deepEqual(
      known(s),
      story.slice(0, i + 1).flatMap((t) => t.learn),
    )
  }
})
test('unknown, damaged, and v1 data never invent progress', () => {
  for (const x of [
    'oops',
    null,
    '{}',
    '{"act":3}',
    JSON.stringify({ ...fresh(), tide: 8 }),
    JSON.stringify({ ...fresh(), port: 'bad' }),
  ])
    assert.deepEqual(restore(x), fresh())
})
