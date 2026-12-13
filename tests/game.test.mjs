import test from 'node:test'
import assert from 'node:assert/strict'
import {
  fresh,
  solve,
  restore,
  known,
  modern,
  sites,
  bearing,
  delta,
  roots,
  evidence,
} from '../src/game.ts'
test('intervocalic T changes across a morpheme boundary, initial T and other letters stay', () => {
  for (const [w, v] of Object.entries({
    'KA·TA': 'KA·DA',
    'MI·TA': 'MI·DA',
    'KA·TU': 'KA·DU',
    TA: 'TA',
    TU: 'TU',
    'KA·LO': 'KA·LO',
    'MI·TU': 'MI·DU',
    TAT: 'TAT',
  }))
    assert.equal(modern(w), v)
})
test('corrupt or missing save, sound default, notebook discovery', () => {
  for (const data of [null, '{}', 'null', 'wrong']) assert.deepEqual(restore(data), fresh())
  const s = fresh()
  s.seen = ['rock', 'pine']
  s.guesses.KA = '树林'
  assert.deepEqual(known(s), ['KA', 'MI', 'LO'])
  assert.deepEqual(restore(JSON.stringify(s)), s)
})
test('all three acts enforce progress and recover from a wrong guess', () => {
  const s = fresh()
  s.drafts = [
    ['MI', 'TA'],
    ['T', 'D', 'T'],
    ['MI', 'MI', 'DU'],
  ]
  assert.ok(solve(s))
  s.seen = [...evidence]
  assert.equal(solve(s), '')
  assert.ok(solve(s))
  s.traced = true
  s.drafts[1][0] = 'D'
  assert.ok(solve(s))
  assert.equal(s.slips[1], 1)
  s.drafts[1][0] = 'T'
  assert.equal(solve(s), '')
  s.port = 'west'
  assert.ok(solve(s))
  s.aligned = true
  s.port = 'east'
  assert.ok(solve(s))
  s.port = 'west'
  assert.equal(solve(s), '')
  assert.equal(s.act, 3)
  assert.equal(restore(JSON.stringify(s)).act, 3)
})
test('only one complete route is accepted', () => {
  const options = [...roots, 'DA', 'DU'],
    valid = []
  for (const port of ['east', 'west'])
    for (const a of options)
      for (const b of options)
        for (const c of options) {
          const s = fresh()
          Object.assign(s, { port, act: 2, aligned: true })
          s.drafts[2] = [a, b, c]
          if (!solve(s)) valid.push([port, a, b, c])
        }
  assert.deepEqual(valid, [['west', 'MI', 'MI', 'DU']])
})
test('only the western village aligns with the rocks in front of the tower-facing observer', () => {
  const x = (p) => sites[p].x * Math.cos(bearing) - sites[p].z * Math.sin(bearing)
  assert.ok(Math.abs(x('rock') - x('west')) < 1e-6)
  assert.ok(x('light') > x('rock') && x('east') > x('light'))
  assert.ok(Math.abs(delta(bearing + Math.PI * 4)) < 1e-6)
})
