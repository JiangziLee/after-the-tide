import { test } from 'node:test'
import assert from 'node:assert/strict'
import { grip, chartMotion } from '../src/gestures.ts'

test('pinch distance does not depend on finger order, including a crossed pair', () => {
  const a = { x: 120, y: 314 },
    b = { x: 280, y: 314 }
  assert.deepEqual(grip(a, b), grip(b, a))
  assert.deepEqual(grip(a, b), { x: 200, y: 314, span: 160 })
  assert.ok(grip(a, a).span > 0)
})
test('an off-centre map point stays between the fingers while pinching and panning', () => {
  const w = 390,
    h = 844,
    from = { x: 122, y: 379 },
    to = { x: 157, y: 423 }
  for (const pitch of [0.34, 0.665, 1.19])
    for (const angle of [-2.4, 0, 0.4, 2])
      for (const ratio of [0.6, 1, 2.2]) {
        const units = 0.03
        const move = chartMotion(from, to, w, h, units, ratio, angle, pitch)
        const x = (from.x - w / 2) * units - move.x * Math.cos(angle) + move.z * Math.sin(angle)
        const y =
          (from.y - h / 2) * units -
          (move.x * Math.sin(angle) + move.z * Math.cos(angle)) * Math.sin(pitch)
        assert.ok(Math.abs((x * ratio) / units + w / 2 - to.x) < 1e-7)
        assert.ok(Math.abs((y * ratio) / units + h / 2 - to.y) < 1e-7)
      }
})
