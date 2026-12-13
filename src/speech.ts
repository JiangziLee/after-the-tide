// Deterministic source / filter model for the island survey's spoken tokens.
// Each voiced segment uses a glottal source passing through parallel resonators.
const vowels: Record<string, number[]> = {
  A: [795, 1230, 2620],
  I: [285, 2270, 3060],
  E: [459, 1970, 2750],
  O: [485, 862, 2460],
  U: [310, 750, 2230],
  M: [248, 1080, 2080],
  N: [260, 1630, 2540],
  L: [365, 1130, 2650],
  R: [333, 1430, 2160],
  D: [214, 1290, 2380],
}
const rate = 24000
export function utterance(word: string) {
  const stream: number[] = []
  let seed = 724,
    phase = 0,
    previous = 0
  const noise = () => (seed = Math.imul(16807, seed) >>> 0) / 2147483648 - 1
  const phones = word.replaceAll('·', '').match(/AI|./gu) || []
  for (const [p, c] of phones.entries()) {
    const stop = 'KTD'.includes(c),
      fric = 'SŠH'.includes(c),
      diph = c === 'AI'
    const dur = stop
      ? 0.094
      : fric
        ? 0.128
        : diph
          ? 0.31
          : c === 'R'
            ? 0.051
            : 'AEIOU'.includes(c)
              ? 0.205
              : 0.103
    const count = Math.round(dur * rate)
    const memory = [
      [0, 0],
      [0, 0],
      [0, 0],
    ]
    for (let i = 0; i < count; i++) {
      const x = i / count,
        time = stream.length / rate
      const hz =
        156 + 16 * Math.sin((Math.PI * (p + x)) / phones.length) - (28 * (p + x)) / phones.length
      phase = (phase + hz / rate) % 1
      const breath = noise()
      const glottis = (phase < 0.52 ? Math.sin((phase * Math.PI) / 0.52) : 0) - 0.33 + 0.028 * breath
      const closure = stop && x < 0.68
      const whisper = fric || (stop && !closure)
      const pulse = whisper ? breath : glottis
      const from = fric
        ? c === 'Š'
          ? [2100, 2970, 3980]
          : c === 'S'
            ? [4640, 5920, 7150]
            : [810, 1600, 2580]
        : stop && !closure
          ? c === 'K'
            ? [1700, 2360, 3050]
            : [3200, 4710, 5800]
          : vowels[diph ? 'A' : c] || [0, 0, 0]
      let value = 0
      for (let j = 0; j < 3; j++) {
        const f =
          from[j] + (diph ? (vowels.I[j] - from[j]) * Math.min(1, Math.max(0, (x - 0.16) * 1.45)) : 0)
        const r = Math.exp((-Math.PI * (whisper ? 740 : 80 + j * 35)) / rate),
          z = memory[j]
        const y = pulse + 2 * r * Math.cos((2 * Math.PI * f) / rate) * z[0] - r * r * z[1]
        z[1] = z[0]
        z[0] = y
        value += y * (1 - r) * Math.sin((2 * Math.PI * f) / rate) * [1, 0.64, 0.34][j]
      }
      const strength = whisper
        ? stop
          ? 0.43
          : 0.33
        : closure && c !== 'D'
          ? 0
          : 'MND'.includes(c)
            ? 0.53
            : 1
      const y = value * strength * Math.min(1, x * 14, (1 - x) * 12) * (1 + 0.035 * Math.sin(27 * time))
      previous = previous * 0.23 + y * 0.77
      stream.push(previous)
    }
  }
  const peak = stream.reduce((m, x) => Math.max(m, Math.abs(x)), 0.01)
  return Float32Array.from(stream, (x) => (x / peak) * 0.72)
}
let engine: AudioContext | undefined
let active: AudioBufferSourceNode | undefined
export function stopReading() {
  active?.stop()
  active = undefined
}
export function readAloud(word: string) {
  stopReading()
  const ctx = (engine ??= new AudioContext())
  void ctx.resume()
  const signal = utterance(word)
  const buffer = ctx.createBuffer(1, signal.length, rate)
  buffer.copyToChannel(signal, 0)
  active = ctx.createBufferSource()
  active.buffer = buffer
  active.connect(ctx.destination)
  active.start()
}
