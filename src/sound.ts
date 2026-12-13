let ctx: AudioContext | undefined, master: GainNode
export function sound(on: boolean) {
  if (!on && !ctx) return
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    const noise = ctx.createBuffer(1, ctx.sampleRate * 7, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    for (const [freq, rate, amount] of [
      [480, 0.125, 0.14],
      [1450, 0.073, 0.042],
    ]) {
      const src = ctx.createBufferSource(),
        wind = ctx.createBiquadFilter(),
        swells = ctx.createGain()
      src.buffer = noise
      src.loop = true
      wind.frequency.value = freq
      const lfo = ctx.createOscillator(),
        depth = ctx.createGain()
      swells.gain.value = amount
      depth.gain.value = amount * 0.69
      lfo.frequency.value = rate
      lfo.connect(depth).connect(swells.gain)
      src.connect(wind).connect(swells).connect(master)
      lfo.start()
      src.start(0, rate * 30)
    }
  }
  if (on) void ctx.resume()
  master.gain.setTargetAtTime(on ? 0.62 : 0, ctx.currentTime, 0.06)
}
export function rustle(click = false) {
  if (!ctx) return
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    env = ctx.createGain()
  const length = click ? 0.066 : 0.26
  const buffer = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  src.buffer = buffer
  const now = ctx.currentTime
  filter.type = 'bandpass'
  filter.frequency.value = click ? 820 : 2100
  env.gain.setValueAtTime(click ? 0.65 : 0.01, now)
  if (!click) env.gain.linearRampToValueAtTime(0.19, now + 0.1)
  env.gain.exponentialRampToValueAtTime(0.001, now + length)
  src.connect(filter).connect(env).connect(master)
  src.start()
}
