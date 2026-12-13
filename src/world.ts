import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { sites, type Place, bearing, delta, modern } from './game.ts'
import { script } from './art.ts'
import { sea } from './sea.ts'

const pi = Math.PI,
  tau = 2 * pi
const { sin, cos } = Math
type Pt = [number, number, number]
export function world(canvas: HTMLCanvasElement, onHit: (p: Place) => void, redraw: () => void) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-10, 10, 7, -7, 0.1, 130)
  const sun = new T.DirectionalLight(0xffe6bf, 2.35)
  sun.position.set(-9, 15, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 })
  sun.shadow.normalBias = 0.014
  sun.shadow.bias = -0.00012
  const ocean = sea()
  scene.add(sun, new T.HemisphereLight(0xfff7e2, 0x9bbdd0, 1.62), ocean)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(36, 36),
    new T.ShadowMaterial({ opacity: 0.24, color: 0x032a39 }),
  )
  shadow.rotation.x = -pi / 2
  shadow.position.y = 0.006
  shadow.receiveShadow = true
  scene.add(shadow)
  let seed = 1671
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pick = (a: string[]) => a[Math.floor(rnd() * a.length)]
  const unitBox = new T.BoxGeometry(),
    unitRock = new T.DodecahedronGeometry(0.5),
    unitPine = new T.ConeGeometry(0.5, 1, 7)
  const barrel = new T.CylinderGeometry(0.5, 0.5, 1, 10),
    spire = new T.ConeGeometry(0.5, 1, 12)
  const groundMat = new T.MeshStandardMaterial({ roughness: 1, flatShading: true })
  const temp = new T.Object3D()
  let batches = new Map<T.BufferGeometry, { m: T.Matrix4; c: T.Color }[]>()
  function piece(
    g: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    ry = 0,
    rz = 0,
    rx = 0,
  ) {
    temp.position.set(x, y, z)
    temp.scale.set(w, h, d)
    temp.rotation.set(rx, ry, rz, 'YXZ')
    temp.updateMatrix()
    if (!batches.has(g)) batches.set(g, [])
    batches.get(g)!.push({ m: temp.matrix.clone(), c: new T.Color(c) })
  }
  function flush(parent: T.Object3D) {
    batches.forEach((list, g) => {
      const m = new T.InstancedMesh(g, groundMat, list.length)
      list.forEach((v, i) => {
        m.setMatrixAt(i, v.m)
        m.setColorAt(i, v.c)
      })
      m.castShadow = m.receiveShadow = true
      parent.add(m)
    })
    batches = new Map()
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    ry = 0,
    rz = 0,
    rx = 0,
  ) {
    piece(unitBox, x, y, z, w, h, d, c, ry, rz, rx)
  }
  const slate = ['#47505a', '#606364', '#596169', '#404d55', '#7d7b72']
  const grass = ['#9da559', '#abb362', '#a4ae62', '#afae66', '#929f51']
  const cream = '#fff1cd',
    red = '#c74b2e',
    coal = '#263843',
    wood = '#875035'
  const rocks = (x: number, y: number, z: number, w: number, h: number, d: number, c = pick(slate)) =>
    piece(unitRock, x, y, z, w, h, d, c, rnd() * 6, rnd() * 0.26 - 0.13)
  function pine(x: number, y: number, z: number, h: number) {
    piece(barrel, x, y + h * 0.16, z, h * 0.075, h * 0.34, h * 0.075, wood)
    const c = pick(['#15473f', '#275942', '#2b5847', '#376d4c', '#216059'])
    for (let i = 0; i < 3; i++)
      piece(
        unitPine,
        x,
        y + h * (0.39 + i * 0.18),
        z,
        h * (0.54 - i * 0.091),
        h * 0.51,
        h * (0.54 - i * 0.091),
        i === 2 && rnd() < 0.6 ? '#47784b' : c,
        i * 1.37,
      )
  }
  function house(x: number, y: number, z: number, s: number, rot: number, roof = red) {
    const part = (
      a: number,
      b: number,
      c: number,
      w: number,
      h: number,
      d: number,
      color: string,
      tilt = 0,
    ) =>
      box(
        x + s * (a * cos(rot) + c * sin(rot)),
        y + s * b,
        z + s * (c * cos(rot) - a * sin(rot)),
        w * s,
        h * s,
        d * s,
        color,
        rot,
        0,
        tilt,
      )
    part(0, 0.31, 0, 1, 0.65, 0.77, cream)
    for (const side of [-1, 1]) {
      part(0, 0.8, side * 0.22, 1.15, 0.08, 0.65, roof, side * 0.72)
      for (let i = 0; i < 3; i++)
        part(side * 0.486, 0.675 + i * 0.1, 0, 0.03, 0.113, 0.68 - i * 0.22, cream)
      part(side * 0.504, 0.37, 0, 0.025, 0.22, 0.18, coal)
      part(0.21, 0.37, side * 0.389, 0.2, 0.23, 0.024, coal)
      part(0.21, 0.375, side * 0.406, 0.024, 0.23, 0.012, cream)
    }
    part(-0.23, 0.23, 0.389, 0.21, 0.46, 0.023, '#36545a')
    part(-0.32, 1, 0.1, 0.16, 0.41, 0.17, '#dfc79a')
    part(-0.32, 1.21, 0.1, 0.2, 0.08, 0.21, coal)
  }
  const past = new T.Group(),
    today = new T.Group()
  scene.add(past, today)
  const layers: T.BufferGeometry[] = []
  function tri(a: Pt, b: Pt, c: Pt, color: string) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c], 3))
    const rgb = new T.Color(color).toArray()
    g.setAttribute('color', new T.Float32BufferAttribute([...rgb, ...rgb, ...rgb], 3))
    g.computeVertexNormals()
    layers.push(g)
  }
  const heights: Record<Place, number> = {
    light: 1.34,
    rock: 1,
    pine: 0.85,
    ruin: 0.45,
    pier: 0.48,
    west: 0.65,
    east: 0.63,
  }
  const sizes = [2.35, 2.4, 2.03, 1.03, 1.42, 1.91, 1.86]
  const keys = Object.keys(sites) as Place[]
  keys.forEach((id, j) => {
    const { x, z } = sites[id],
      h = heights[id],
      r = sizes[j],
      N = 27
    const rings: Pt[][] = []
    for (let i = 0; i < N; i++) {
      const a = (tau * i) / N,
        bay = j < 2 && sin(a) > 0.25
      const q =
        (0.94 + 0.055 * sin(3 * a + j) + rnd() * 0.11) * (bay ? 1 - 0.54 * Math.pow(sin(a), 9) : 1)
      const dx = r * cos(a) * q,
        dz = r * sin(a) * 0.81 * q
      const pt = (k: number, y: number): Pt => [x + dx * k, y, z + dz * k]
      rings.push([
        pt(1.1, -0.17),
        pt(1, 0.12 + rnd() * 0.07),
        pt(0.93, h - 0.15 - rnd() * 0.08),
        pt(0.88, h),
        pt(0.49, h + 0.04 * rnd()),
      ])
      for (let m = 0; m < 4; m++) {
        const [X, , Z] = pt(1.05 + rnd() * 0.27, 0),
          s = r * (0.04 + rnd() ** 3 * 0.24)
        if (rnd() < 0.8) rocks(X, 0.02, Z, s, s * (0.48 + rnd() * 0.62), s * 0.78)
        const P = pt(1.14 + rnd() * 0.13, 0)
        box(
          P[0],
          0.014,
          P[2],
          0.08 + rnd() * 0.38,
          0.009,
          0.018 + rnd() * 0.032,
          '#c1f3db',
          -a - pi / 2,
        )
      }
      const [X, , Z] = pt(0.93, 0)
      if (rnd() < 0.81)
        piece(
          new T.CylinderGeometry(0.5, 0.57, 1, 5),
          X,
          h * 0.39,
          Z,
          r * 0.26,
          h * (0.56 + rnd() * 0.45),
          r * 0.26,
          pick(slate),
          rnd(),
          rnd() * 0.22 - 0.11,
        )
      if (id !== 'ruin') {
        for (let m = 0; m < 5; m++) {
          const [X, , Z] = pt(0.52 + rnd() * 0.33, 0)
          const u = rnd() * 0.12 + 0.03
          piece(
            unitPine,
            X + rnd() * 0.14,
            h + 0.04,
            Z,
            u,
            0.07 + rnd() * 0.14,
            u,
            pick(['#839336', '#d9bc54', '#cbd05f', '#75813c', '#ebdd92']),
            a,
          )
        }
      }
    }
    rings.forEach((ring, i) => {
      const other = rings[(i + 1) % N]
      for (let k = 0; k < 4; k++) {
        const colors = [['#a59a76', '#b2a285'], slate, ['#888340', '#a1974b'], grass][k]
        tri(ring[k], ring[k + 1], other[k], pick(colors))
        tri(other[k], ring[k + 1], other[k + 1], pick(colors))
      }
      tri([x, h, z], other[4], ring[4], pick(grass))
    })
  })
  const earth = new T.Mesh(
    mergeGeometries(layers),
    new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }),
  )
  earth.castShadow = earth.receiveShadow = true
  scene.add(earth)
  layers.forEach((g) => g.dispose())
  // Split headland, sheltering pines, and the keepers' cottages.
  for (const [x, z, h, w] of [
    [-5.72, -1.75, 2.45, 1.02],
    [-4.91, -1.54, 1.71, 0.79],
  ]) {
    piece(new T.CylinderGeometry(0.35, 0.59, 1, 6), x, 1 + h / 2, z, w, h, w, pick(slate), 0.38, -0.065)
    for (let i = 0; i < 7; i++)
      piece(
        barrel,
        x + 0.44 * w * sin(i * 0.9),
        1 + 0.29 * h,
        z + 0.44 * w * cos(i * 0.9),
        0.26,
        h * (0.48 + rnd() * 0.53),
        0.26,
        pick(slate),
        i,
        0.03,
      )
  }
  for (let i = 0; i < 14; i++)
    rocks(-5.3 + rnd() * 2.4 - 1.2, 1, -1.68 + rnd() * 0.82, 0.47, 0.23 + rnd() * 0.47, 0.45)
  for (let i = 0; i < 39; i++) {
    const a = i * 2.4,
      r = 1.8 * Math.sqrt((i + 0.2) / 39)
    pine(5.2 + cos(a) * r, 0.85, -1.85 + sin(a) * r * 0.58, 0.79 + rnd() * 1.26)
  }
  for (const x of [-1.36, -1.08, 1.31]) pine(x, 1.34, -4.58 + rnd() * 0.6, 0.61 + rnd() * 0.6)
  house(-0.85, 1.34, -3.98, 0.73, -0.3)
  const ly = 1.34,
    lz = -4.4
  for (const [y, h, r1, r2, c] of [
    [0, 0.2, 0.62, 0.69, coal],
    [0.2, 1.03, 0.438, 0.53, cream],
    [1.23, 0.51, 0.392, 0.438, red],
    [1.74, 0.79, 0.32, 0.392, cream],
    [2.53, 0.14, 0.49, 0.49, coal],
    [2.67, 0.52, 0.31, 0.31, '#ffcf77'],
    [3.19, 0.08, 0.43, 0.43, coal],
    [3.27, 0.31, 0.025, 0.48, red],
  ] as const) {
    piece(new T.CylinderGeometry(r1, r2, h, 14), 0, ly + y + h / 2, lz, 1, 1, 1, c)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    box(0.46 * sin(a), ly + 2.77, lz + 0.46 * cos(a), 0.032, 0.22, 0.032, coal)
    box(0.46 * sin(a), ly + 2.88, lz + 0.46 * cos(a), 0.26, 0.032, 0.024, coal, a)
    if (i % 2 === 0) box(0.3 * sin(a), ly + 2.94, lz + 0.3 * cos(a), 0.04, 0.53, 0.04, coal)
  }
  box(0, ly + 3.65, lz, 0.038, 0.35, 0.038, coal)
  for (let i = 0; i < 3; i++)
    box(0, ly + 0.45 + i * 0.86, lz + 0.52 - i * 0.08, 0.155, 0.35 - i * 0.06, 0.05, coal)
  flush(scene)
  for (let i = 0; i < 11; i++) {
    const a = (tau * i) / 11,
      h = 0.26 + rnd() * (i < 5 ? 0.32 : 0.83)
    box(
      0.47 * cos(a),
      0.44 + h / 2,
      0.47 * sin(a),
      0.24,
      h,
      0.26,
      pick(['#958d79', '#adab99', '#817b6c']),
      -a,
    )
  }
  box(0.24, 0.78, 0.39, 0.52, 0.35, 0.3, wood, -0.15)
  box(0.24, 0.98, 0.39, 0.55, 0.07, 0.34, coal, -0.15)
  flush(today)
  for (const id of ['west', 'east'] as const) {
    const { x, z } = sites[id],
      y = heights[id]
    house(x - 0.55, y, z + 0.2, 0.81, -0.23)
    house(x + 0.48, y, z + 0.1, 0.91, 0.43, id === 'west' ? '#4b6264' : red)
    house(x - 0.15, y, z - 0.59, 0.64, 0.15, '#88483a')
    flush(scene)
    for (let i = 0; i < 12; i++) {
      const a = pi * 0.9 + i * 0.27,
        X = x + cos(a) * 1.24,
        Z = z + sin(a) * 0.98
      if (id === 'east') pine(X, y, Z, 0.75 + rnd() * 0.75)
      else piece(barrel, X, y + 0.08, Z, 0.17, 0.19, 0.17, wood)
    }
    flush(today)
    for (let i = 0; i < 6; i++) box(x - 0.85 + i * 0.25, y + 0.12, z + 0.71, 0.045, 0.28, 0.045, wood)
    box(x - 0.22, y + 0.19, z + 0.71, 1.32, 0.06, 0.04, cream)
  }
  house(-0.31, 0.48, 3.53, 1.05, -0.14)
  house(0.49, 0.48, 3.46, 0.62, 0.14, coal)
  for (let i = 0; i < 15; i++)
    box(0.3, 0.39, 4.37 + i * 0.14, 0.79, 0.095, 0.132, i % 3 ? wood : '#b77c45')
  for (const X of [-0.11, 0.71])
    for (let i = 0; i < 4; i++) piece(barrel, X, 0.29, 4.63 + i * 0.56, 0.107, 0.7, 0.107, '#543d2c')
  for (let i = 0; i < 8; i++) {
    const X = 2.1 + i * 0.42,
      Z = -3.55 + sin(i * 0.39) * 0.76
    rocks(X, 0.06, Z, 0.24 + rnd() * 0.54, 0.2 + rnd() * 0.57, 0.44)
  }
  for (const [x, z] of [
    [-2.4, -3.8],
    [-2.87, -3.33],
    [-7.5, 2.45],
    [7.18, 2.3],
    [2.25, 5.55],
    [-1.65, 2.5],
    [-7.57, -3.58],
  ]) {
    for (let i = 0; i < 8; i++)
      rocks(
        x + rnd() * 0.9 - 0.45,
        0.05,
        z + rnd() * 0.84 - 0.42,
        0.12 + rnd() * 0.76,
        rnd() * 0.83,
        0.5,
      )
  }
  for (const [x, z] of [
    [-2.57, 0.64],
    [2.8, 1.7],
    [-1.85, 5.25],
    [7.35, 0.65],
  ]) {
    piece(barrel, x, 0.14, z, 0.19, 0.34, 0.19, red)
    piece(barrel, x, 0.23, z, 0.2, 0.09, 0.2, cream)
    piece(spire, x, 0.4, z, 0.18, 0.18, 0.18, red)
  }
  flush(scene)
  // The recovered chart reconstructs the missing grove and the old tower.
  for (let i = 0; i < 18; i++) {
    const a = pi * 0.91 + i * 0.15
    pine(sites.west.x + cos(a) * 1.23, 0.65, sites.west.z + sin(a) * 0.95, 0.81 + rnd() * 0.87)
  }
  for (let i = 0; i < 9; i++)
    pine(0.73 * cos(i * 0.69), 0.46, 0.59 * sin(i * 0.69), 0.72 + rnd() * 0.61)
  piece(new T.CylinderGeometry(0.23, 0.42, 1.93, 10), 0, 1.41, 0, 1, 1, 1, cream)
  piece(barrel, 0, 2.36, 0, 0.63, 0.12, 0.63, coal)
  piece(barrel, 0, 2.55, 0, 0.4, 0.29, 0.4, '#f6bb64')
  piece(spire, 0, 2.84, 0, 0.66, 0.31, 0.66, red)
  for (let i = 0; i < 4; i++) rocks(4.19 + i * 0.42, 0.68, 2.75, 0.67, 0.59 + rnd() * 0.48, 0.75)
  flush(past)
  const ferry = new T.Group()
  piece(new T.CylinderGeometry(0.5, 0.36, 0.33, 8), 0, 0.15, 0, 0.84, 1, 1.85, '#713e2a')
  piece(barrel, 0, 0.32, 0, 0.85, 0.08, 1.85, cream)
  box(0, 0.56, 0.04, 0.61, 0.48, 0.7, cream)
  box(0, 0.69, 0.04, 0.63, 0.14, 0.72, coal)
  box(0, 0.85, 0.04, 0.71, 0.1, 0.87, red)
  piece(barrel, 0, 1.02, 0.24, 0.16, 0.32, 0.16, coal)
  piece(barrel, 0, 1.11, 0.24, 0.17, 0.07, 0.17, red)
  box(0, 0.89, -0.53, 0.036, 1.18, 0.036, wood)
  box(0.14, 1.4, -0.53, 0.28, 0.147, 0.027, red)
  flush(ferry)
  scene.add(ferry)
  const glow = new T.Mesh(new T.SphereGeometry(0.34), new T.MeshBasicMaterial({ color: 0xfff7ba }))
  glow.position.set(0, ly + 2.94, lz)
  scene.add(glow)
  const end = new T.Vector3(0.24, 1, 0.4),
    dir = end.clone().sub(glow.position)
  const beam = new T.Mesh(
    new T.ConeGeometry(0.84, dir.length(), 28, 1, true),
    new T.MeshBasicMaterial({
      color: 0xffdb79,
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  beam.position.copy(glow.position).lerp(end, 0.5)
  beam.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), dir.normalize())
  scene.add(beam)
  const spot = new T.PointLight(0xffbb44, 3, 2.8)
  spot.position.copy(end).addScalar(0.23)
  scene.add(spot)
  const birds = Array.from({ length: 10 }, (_, i) => {
    const b = new T.Group()
    for (const sign of [-1, 1]) box(sign * 0.098, 0.035, 0, 0.218, 0.027, 0.08, cream, 0, sign * 0.36)
    flush(b)
    scene.add(b)
    b.scale.setScalar(0.65 + rnd() * 0.59)
    return {
      b,
      x: i % 2 ? 2.63 : -3.28,
      y: 2.65 + rnd() * 1.18,
      z: i % 2 ? -2.42 : 2.5,
      offset: rnd() * 6,
    }
  })
  const flags = new Map<Place, T.Mesh>()
  for (const p of keys) {
    const { x, z, word } = sites[p]
    if (!word) continue
    const board = new T.Mesh(
      new T.PlaneGeometry(0.67, 0.19),
      new T.MeshBasicMaterial({ side: T.DoubleSide }),
    )
    board.position.set(
      x + (p === 'rock' ? -1.04 : 0.58),
      heights[p] + 0.24,
      z + (p === 'rock' || p === 'pine' ? 0.28 : 0.72),
    )
    board.rotation.x = -0.36
    scene.add(board)
    flags.set(p, board)
    box(board.position.x, heights[p] + 0.1, board.position.z, 0.054, 0.32, 0.052, wood)
  }
  flush(scene)
  const labels = new Map<string, T.Texture>()
  function boardMap(word: string) {
    if (labels.has(word)) return labels.get(word)!
    const img = new Image(),
      tex = new T.Texture(img)
    tex.colorSpace = T.SRGBColorSpace
    img.onload = () => (tex.needsUpdate = true)
    img.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        script(word, '#fff0c6').replace(
          'stroke-width="2.2"',
          'stroke-width="2.7" style="background:#5a3828"',
        ),
      )
    labels.set(word, tex)
    return tex
  }
  const targets = keys.map((p, i) => {
    const m = new T.Mesh(new T.CylinderGeometry(sizes[i] * 0.78, sizes[i], heights[p] + 0.7, 12))
    m.position.set(sites[p].x, heights[p] / 2, sites[p].z)
    m.userData.site = p
    m.updateMatrixWorld()
    return m
  })
  // Extend click volumes to the visible landmark tops.
  for (const [index, height, radius] of [
    [0, 3.55, 0.83],
    [1, 2.47, 1.31],
    [2, 5.22, 0.57],
  ]) {
    const p = keys[index],
      s = sites[p]
    const m = new T.Mesh(new T.CylinderGeometry(radius, radius, height, 10))
    m.position.set(s.x, height / 2, s.z)
    m.userData.site = p
    m.updateMatrixWorld()
    targets.push(m)
  }
  const ray = new T.Raycaster()
  let w = 0,
    h = 0,
    base = 0,
    act = 0,
    focus: Place | undefined
  const initial = -0.225
  let angle = initial,
    yaw = angle,
    tilt = 0.665,
    pitch = tilt,
    zoom = 1,
    mag = 1
  const center = new T.Vector3(0, 1.36, 0),
    aim = center.clone()
  let departing: number | null = null
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8))
    renderer.setSize(w, h, false)
    base = Math.max(15.15, (19.8 * h) / w)
    camera.top = base / 2
    camera.bottom = -base / 2
    camera.left = (-base * w) / h / 2
    camera.right = -camera.left
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  function reset(bearingAngle = initial) {
    focus = undefined
    yaw = bearingAngle
    pitch = 0.665
    mag = 1
    aim.set(0, 1.36, 0)
  }
  function inspect(p: Place) {
    focus = p
    mag = 1.72
    pitch = 0.55
    const s = sites[p],
      off = w > 760 ? (Math.min(225, w * 0.208) * base) / h / mag : 0
    aim.set(s.x + cos(yaw) * off, heights[p] + (p === 'light' ? 1.44 : 0.68), s.z - sin(yaw) * off)
  }
  function stage(a: number, old = false, animate = false) {
    act = a
    glow.visible = a > 0
    beam.visible = spot.visible = a === 1 || a === 2
    past.visible = old
    today.visible = !old
    if (animate) {
      departing = performance.now()
      reset()
      mag = 1.42
    }
    if (!a) departing = null
    for (const [p, board] of flags) {
      board.visible = a === 3 || ['light', 'rock', 'pine'].includes(p) || (a > 0 && p === 'ruin')
      const mat = board.material as T.MeshBasicMaterial
      if (board.visible) {
        mat.map = boardMap(a === 3 && !old ? modern(sites[p].word) : sites[p].word)
        mat.needsUpdate = true
      }
    }
    renderer.shadowMap.needsUpdate = true
  }
  let startX = 0,
    startY = 0,
    lastX = 0,
    lastY = 0,
    held = false,
    moved = false
  canvas.onpointerdown = (e) => {
    if (focus) return
    canvas.setPointerCapture(e.pointerId)
    held = true
    moved = false
    startX = lastX = e.clientX
    startY = lastY = e.clientY
  }
  function hit(e: PointerEvent): Place | undefined {
    ray.setFromCamera(new T.Vector2((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2), camera)
    return ray.intersectObjects(targets, false)[0]?.object.userData.site
  }
  canvas.onpointermove = (e) => {
    if (!held) {
      canvas.style.cursor = hit(e) ? 'pointer' : 'grab'
      return
    }
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 4) moved = true
    if (moved) {
      yaw -= (e.clientX - lastX) * 0.006
      pitch = T.MathUtils.clamp(pitch + (e.clientY - lastY) * 0.004, 0.34, 1.19)
      canvas.style.cursor = 'grabbing'
    }
    lastX = e.clientX
    lastY = e.clientY
  }
  canvas.onpointercancel = () => (held = false)
  canvas.onpointerup = (e) => {
    if (!held) return
    held = false
    canvas.style.cursor = 'grab'
    const p = hit(e)
    if (!moved && p) onHit(p)
  }
  function scale(v: number) {
    mag = T.MathUtils.clamp(mag * v, 0.72, 2.25)
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      if (!focus) scale(Math.exp(-e.deltaY * 0.0012))
    },
    { passive: false },
  )
  const crossing = new T.CubicBezierCurve3(
    new T.Vector3(1.23, 0, 5.68),
    new T.Vector3(1.35, 0, 7.84),
    new T.Vector3(-3.22, 0, 7.32),
    new T.Vector3(-3.79, 0, 5.44),
  )
  const wake = Array.from({ length: 18 }, (_, i) => {
    const w = new T.Mesh(
      unitBox,
      new T.MeshBasicMaterial({ color: 0xc8f0dc, transparent: true, opacity: 0.67 }),
    )
    w.scale.set(0.12 + rnd() * 0.21, 0.01, 0.032)
    w.visible = false
    scene.add(w)
    return w
  })
  const project = (p: Place) => {
    const s = sites[p],
      elev = { rock: 3.51, light: 5.18, pine: 2.98, ruin: 1.52, pier: 1.93, west: 1.86, east: 2.12 }
    const v = new T.Vector3(s.x, elev[p], s.z).project(camera)
    return { x: ((v.x + 1) * w) / 2, y: ((1 - v.y) * h) / 2 }
  }
  let last = performance.now()
  function frame(now: number) {
    requestAnimationFrame(frame)
    if (document.hidden || now - last < 15) return
    const t = now * 0.001,
      dt = Math.min(0.1, (now - last) * 0.001)
    last = now
    ocean.material.uniforms.time.value = t
    const f = 1 - Math.exp(-dt * 9)
    if (departing !== null) {
      const remaining = Math.max(0, 1 - (now - departing) / 5100)
      mag = 1 + 0.42 * remaining
      aim.set(0, 1.36 - 3.6 * remaining, 0)
      if (now - departing > 5400) departing = null
    }
    angle += (yaw - angle) * f
    tilt += (pitch - tilt) * f
    zoom += (mag - zoom) * f
    center.lerp(aim, f)
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    camera.position
      .set(sin(angle) * cos(tilt), sin(tilt), cos(angle) * cos(tilt))
      .multiplyScalar(46)
      .add(center)
    camera.lookAt(center)
    camera.updateMatrixWorld()
    const k = act !== 3 ? 0 : departing === null ? 1 : T.MathUtils.smoothstep(now - departing, 0, 5400)
    ferry.position.copy(crossing.getPoint(k))
    ferry.position.y = 0.04 + 0.043 * sin(2.1 * t)
    const tangent = crossing.getTangent(k)
    ferry.rotation.set(0.036 * sin(t * 2), Math.atan2(-tangent.x, -tangent.z), 0.04 * cos(1.62 * t))
    wake.forEach((w, i) => {
      const a = k - (i + 8) * 0.009
      w.visible = k > 0 && k < 1 && a > 0
      if (!w.visible) return
      w.position.copy(crossing.getPoint(a))
      const right = crossing.getTangent(a).cross(camera.up)
      w.position.addScaledVector(right, (0.27 + i * 0.018) * (i % 2 ? 1 : -1))
      w.position.y = 0.02
      w.rotation.y = ferry.rotation.y + (i % 2 ? 0.7 : -0.7)
      w.material.opacity = 0.81 * (1 - i / 20) * Math.min(1, (1 - k) * 7)
    })
    birds.forEach(({ b, x, y, z, offset }, i) => {
      const a = t * 0.26 + offset
      b.position.set(x + sin(a) * 1.6, y + sin(t * 1.5 + i) * 0.11, z + cos(a) * 0.95)
      b.rotation.set(0, a - pi / 2, 0.32 * sin(a))
    })
    renderer.render(scene, camera)
    redraw()
  }
  requestAnimationFrame(frame)
  return {
    stage,
    project,
    reset,
    inspect,
    scale,
    get angle() {
      return angle
    },
    get near() {
      return Math.abs(delta(angle)) < 0.102
    },
    turn: (steps: number) => {
      pitch = 0.665
      mag = 1
      yaw += steps * 0.085
      if (Math.abs(delta(yaw)) < 0.034) yaw -= delta(yaw)
    },
    align: () => reset(angle - delta(angle)),
    bearing,
  }
}
