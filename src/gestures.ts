// Screen coordinates are CSS pixels on the full-viewport chart.
export type Point = { x: number; y: number }
export type Grip = Point & { span: number }
type Contact = Point & { start: Point }

export function grip(a: Point, b: Point): Grip {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    span: Math.max(12, Math.hypot(a.x - b.x, a.y - b.y)),
  }
}

// Keep the sea point below the fingers fixed while the orthographic scale changes.
export function chartMotion(
  from: Point,
  to: Point,
  width: number,
  height: number,
  unitsPerPixel: number,
  scaleRatio: number,
  yaw: number,
  pitch: number,
) {
  const across = (from.x - width / 2 - (to.x - width / 2) / scaleRatio) * unitsPerPixel
  const down =
    ((from.y - height / 2 - (to.y - height / 2) / scaleRatio) * unitsPerPixel) / Math.sin(pitch)
  return {
    x: across * Math.cos(yaw) + down * Math.sin(yaw),
    z: down * Math.cos(yaw) - across * Math.sin(yaw),
  }
}

type Actions = {
  enabled: () => boolean
  tap: (e: PointerEvent, marker: HTMLElement | null) => void
  hover: (e: PointerEvent) => void
  rotate: (dx: number, dy: number) => void
  transform: (from: Point, to: Point, ratio: number) => void
}

export function bindChart(el: HTMLElement, actions: Actions) {
  const points = new Map<number, Contact>()
  let marker: HTMLElement | null = null
  let moved = false,
    pan = false,
    multi = false
  const pair = () => {
    const [a, b] = points.values()
    return grip(a, b)
  }
  function clear() {
    points.clear()
    marker = null
    el.classList.remove('dragging')
  }
  el.onpointerdown = (e) => {
    if (!actions.enabled() || e.button === 1) return
    const pos = { x: e.clientX, y: e.clientY }
    if (!points.size) {
      moved = multi = false
      pan = e.shiftKey || e.button === 2
      marker = (e.target as Element).closest<HTMLElement>('.pin')
    } else multi = true
    points.set(e.pointerId, { ...pos, start: pos })
    el.setPointerCapture(e.pointerId)
  }
  el.onpointermove = (e) => {
    const p = points.get(e.pointerId)
    if (!p) {
      if (!points.size && e.pointerType === 'mouse') actions.hover(e)
      return
    }
    const prev = points.size === 2 ? pair() : null
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y
    p.x = e.clientX
    p.y = e.clientY
    if (
      points.size === 1 &&
      !moved &&
      Math.hypot(p.x - p.start.x, p.y - p.start.y) > (e.pointerType === 'touch' ? 9 : 4)
    )
      moved = true
    if ((points.size === 1 && !moved) || points.size > 2) return
    el.classList.add('dragging')
    if (prev) {
      const next = pair()
      actions.transform(prev, next, next.span / prev.span)
    } else if (pan) actions.transform({ x: p.x - dx, y: p.y - dy }, p, 1)
    else actions.rotate(dx, dy)
  }
  function finish(e: PointerEvent, cancelled: boolean) {
    const p = points.get(e.pointerId)
    if (!p) return
    points.delete(e.pointerId)
    // The remaining finger may rotate the chart, but can never trigger a tap.
    if (points.size) {
      if (points.size === 1) {
        const [remaining] = points.values()
        remaining.start = { x: remaining.x, y: remaining.y }
        moved = false
      }
      return
    }
    const pin = marker
    const tap =
      !cancelled &&
      !multi &&
      !moved &&
      !pan &&
      Math.hypot(e.clientX - p.start.x, e.clientY - p.start.y) <= (e.pointerType === 'touch' ? 9 : 4)
    clear()
    if (tap) actions.tap(e, pin)
  }
  el.onpointerup = (e) => finish(e, false)
  el.onpointercancel = el.onlostpointercapture = (e) => finish(e, true)
  el.oncontextmenu = (e) => e.preventDefault()
  window.addEventListener('blur', clear)
  document.addEventListener('visibilitychange', clear)
  return clear
}
