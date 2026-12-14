// Windowlight · Night crossing. Pitches are MIDI notes. Each phrase spans one
// swell of the water, with a much longer cycle for the little answering bells.
const phrases = [
  // bass and strings             felt piano and glass (offset, pitch, strength)
  [[38, 45, 54, 61, 64], [[.33, 57, .81], [1.71, 66, .72], [2.26, 64, .50], [5.50, 73, .42]]],
  [[35, 42, 50, 57, 64], [[.54, 50, .72], [2.46, 61, .65], [2.69, 66, .49], [6.18, 69, .39]]],
  [[31, 43, 50, 59, 66], [[.72, 57, .71], [1.03, 62, .60], [4.23, 71, .48]]],
  [[33, 45, 52, 59, 62], [[.35, 52, .69], [3.04, 64, .63], [3.81, 57, .48], [5.28, 69, .36]]],
  [[30, 42, 49, 57, 64], [[.62, 54, .71], [2.00, 61, .64], [4.38, 69, .51], [4.99, 68, .30]]],
  [[31, 43, 50, 57, 66], [[.95, 59, .66], [3.81, 66, .46], [4.12, 62, .61]]],
  [[40, 47, 54, 62, 67], [[.36, 52, .76], [1.16, 59, .63], [3.20, 66, .51], [5.55, 74, .40]]],
  [[33, 40, 52, 59, 62], [[1.14, 57, .78], [2.20, 64, .46], [5.02, 61, .65]]],
]
const relayNotes = [62, 66, 69, 71, 74, 76]
const period = 7.8
const hz = note => 440 * 2 ** ((note - 69) / 12)

function orchestra(ctx) {
  const master = ctx.createGain()
  const mix = ctx.createGain()
  const hall = ctx.createGain()
  const ceiling = ctx.createWaveShaper()
  ceiling.curve = Float32Array.from({ length: 2049 }, (_, i) => .95 * Math.tanh((i - 1024) / 880))
  mix.connect(ceiling).connect(master).connect(ctx.destination)
  hall.connect(mix)

  // Synthesize the two sides of the harbour independently. Keep the impulse
  // short and diffuse, with a few early returns from stone and timber.
  let seed = 22731
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }
  const rate = ctx.sampleRate
  const noise = ctx.createBuffer(1, rate * 5, rate)
  const hiss = noise.getChannelData(0)
  for (let i = 0; i < hiss.length; i++) hiss[i] = random()
  const room = ctx.createConvolver()
  const impulse = ctx.createBuffer(2, Math.floor(2.85 * rate), rate)
  for (let side = 0; side < 2; side++) {
    const data = impulse.getChannelData(side)
    for (let i = Math.floor(.034 * rate); i < data.length; i++) {
      data[i] = random() * Math.exp(-2.28 * i / rate) * Math.sqrt(2.2 / rate)
    }
    data[Math.floor(rate * (.051 + side * .016))] += .15
    data[Math.floor(rate * (.139 - side * .021))] -= .09
  }
  room.normalize = false
  room.buffer = impulse
  const shade = ctx.createBiquadFilter()
  shade.frequency.value = 3500
  hall.connect(shade).connect(room).connect(mix)

  function channel(pan, destination = hall) {
    const node = ctx.createStereoPanner()
    node.pan.value = pan
    node.connect(destination)
    return node
  }

  function envelope(out, at, volume, rise, length, hold = 0) {
    const amp = ctx.createGain()
    const peak = at + rise
    amp.gain.setValueAtTime(0, at)
    amp.gain.linearRampToValueAtTime(volume, peak)
    if (hold) amp.gain.linearRampToValueAtTime(volume * .8, peak + hold)
    amp.gain.exponentialRampToValueAtTime(volume * .001, at + length)
    amp.gain.linearRampToValueAtTime(0, at + length + .01)
    amp.connect(out)
    return amp
  }

  function partial(out, at, pitch, volume, rise, length, bend = 1) {
    const tone = ctx.createOscillator()
    tone.frequency.setValueAtTime(pitch * bend, at)
    tone.frequency.exponentialRampToValueAtTime(pitch, at + Math.min(.09, length * .7))
    tone.connect(envelope(out, at, volume, rise, length))
    tone.start(at)
    tone.stop(at + length + .02)
  }

  function wash(out, at, center, volume, rise, length, end = center) {
    const foam = ctx.createBufferSource()
    foam.buffer = noise
    foam.loop = true
    const band = ctx.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = .78
    band.frequency.setValueAtTime(center, at)
    band.frequency.exponentialRampToValueAtTime(end, at + length)
    foam.connect(band).connect(envelope(out, at, volume, rise, length))
    foam.start(at, (at * .731 + center * .003) % noise.duration)
    foam.stop(at + length + .02)
  }

  // The hammer loses its brightness first. Two slightly mismatched strings
  // remain audible in the tail. For the glass, replace them with bell modes.
  function strike(at, note, volume, pan, glass = false) {
    const out = channel(pan)
    const f = hz(note)
    if (glass) {
      partial(out, at, f, volume, .007, 2.45)
      partial(out, at, f * 2.011, volume * .21, .003, 1.07)
      partial(out, at, f * 2.713, volume * .11, .002, .67)
      partial(out, at, f * 4.86, volume * .042, .002, .32)
    } else {
      partial(out, at, f, volume * .76, .012, 4.7, 1.002)
      partial(out, at, f * .997, volume * .41, .016, 4.1)
      partial(out, at, f * 2.001, volume * .38, .008, 1.82)
      partial(out, at, f * 3.006, volume * .18, .005, 1.05)
      partial(out, at, f * 4.02, volume * .065, .004, .53)
      wash(out, at, 1250, volume * .15, .005, .092)
    }
  }

  const strings = ctx.createPeriodicWave(
    new Float32Array(6), Float32Array.of(0, 1, .32, .13, .066, .035)
  )
  function phrase(at, index) {
    const [chord, keys] = phrases[index % phrases.length]
    for (const side of [-1, 1]) {
      const shore = channel(side * .75, mix)
      wash(shore, at + (side + 1) * 1.96, 555, .076, 2.62, 10.1, 160)
      wash(shore, at + (1 - side) * 1.3, 3400, .018, 2.05, 8.8, 1180)
    }
    chord.forEach((note, i) => {
      const t = at + i * .056
      const volume = [.098, .049, .041, .035, .028][i]
      const out = channel([0, -.38, .37, -.57, .52][i])
      const amp = envelope(out, t, volume, index ? 1.85 : .92, 12.6, index ? 5.25 : 6.18)
      for (const spread of [-1, 1]) {
        const voice = ctx.createOscillator()
        voice.setPeriodicWave(strings)
        voice.frequency.value = hz(note)
        voice.detune.setValueAtTime(spread * 1.4, t)
        voice.detune.linearRampToValueAtTime(spread * 5.6, t + 5.1 + i * .2)
        voice.detune.linearRampToValueAtTime(spread * 2.4, t + 12.6)
        voice.connect(amp)
        voice.start(t)
        voice.stop(t + 12.62)
      }
    })
    keys.forEach(([offset, note, velocity], k) => {
      const drift = Math.sin(index * 2.41 + k)
      strike(at + offset + drift * .056, note, .142 * velocity, drift * .32, note > 68)
    })
    if (index % 3 === 1) strike(at + 6.74, chord[3] + 24, .025, -.57, true)
  }

  function cue(at, name, n = 0) {
    const i = Math.max(0, Math.min(5, n | 0))
    const pan = (i - 2.5) * .17
    const note = relayNotes[i]
    if (name === 'tick') {
      const latch = channel(pan)
      wash(latch, at, 2780, .169, .001, .048, 1450)
      partial(latch, at, 329 + i * 19, .145, .002, .082, 1.46)
      partial(latch, at + .012, 1260 + i * 61, .065, .001, .097)
    } else if (name === 'link') {
      strike(at, note, .161, pan, true)
      strike(at + .085, note + 12, .046, -pan * .5, true)
    } else if (name === 'lost') {
      const dim = channel(pan)
      partial(dim, at, hz(note - 12), .109, .012, .54, 1.055)
      partial(dim, at + .089, hz(note - 19), .082, .017, .72)
      wash(dim, at, 1560, .046, .044, .36, 400)
    } else if (name === 'lift') {
      wash(channel(-.26), at, 420, .118, .14, .62, 3350)
      strike(at + .016, 57, .106, -.31)
      strike(at + .197, 76, .08, .39, true)
    } else if (name === 'start') {
      strike(at, 50, .177, -.14)
      strike(at + .16, 57, .118, .24)
      strike(at + .57, 64, .081, -.25, true)
    } else if (name === 'win') {
      wash(channel(0), at, 580, .111, .55, 3.1, 3200)
      strike(at, 38, .209, 0)
      strike(at + .045, 57, .125, -.3)
      strike(at + .128, 64, .126, .27)
      strike(at + .55, 66, .131, -.16)
      strike(at + .582, 74, .121, .19, true)
      strike(at + 1.32, 81, .052, -.36, true)
    }
  }
  return { phrase, cue, master: master.gain }
}

export function makeSound() {
  let active
  let destroyed = false
  function set(on) {
    if (destroyed || Boolean(active) === Boolean(on)) return
    if (!on) {
      active.stop()
      active = undefined
      return
    }
    const Context = window.AudioContext || window.webkitAudioContext
    if (!Context) return
    // Audio can be present in the browser but unavailable to this page.
    // Keep the puzzle usable if the device or a new context is refused.
    let ctx, score
    try {
      ctx = new Context()
      score = orchestra(ctx)
    } catch {
      ctx?.close().catch(() => {})
      return
    }
    let next = ctx.currentTime + .025
    let index = 0
    let timer
    function schedule() {
      if (next > ctx.currentTime + .25) return
      next = Math.max(next, ctx.currentTime)
      score.phrase(next, index++)
      next += period
    }
    function visibility() {
      clearInterval(timer)
      if (document.hidden) {
        ctx.suspend().catch(() => {})
      } else {
        ctx.resume().catch(() => {})
        schedule()
        timer = setInterval(schedule, 100)
      }
    }
    function stop() {
      document.removeEventListener('visibilitychange', visibility)
      clearInterval(timer)
      const release = () => ctx.close().catch(() => {})
      if (ctx.state === 'running') {
        score.master.setTargetAtTime(0, ctx.currentTime, .005)
        setTimeout(release, 40)
      } else {
        release()
      }
    }
    active = { ctx, score, stop }
    document.addEventListener('visibilitychange', visibility)
    visibility()
  }
  function play(name, n) {
    if (active && !document.hidden) active.score.cue(active.ctx.currentTime + .005, name, n)
  }
  function destroy() {
    set(false)
    destroyed = true
  }
  return { set, play, destroy }
}

// Use the very same instruments and cue clock for the film. No live context
// or audio device is opened when rendering a take.
export async function renderScore(seconds, events = []) {
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * 48000), 48000)
  const score = orchestra(ctx)
  for (let i = 0; i * period < seconds; i++) score.phrase(i * period, i)
  for (const [at, name, n] of events) {
    if (at >= 0 && at < seconds) score.cue(at, name, n)
  }
  score.master.setValueAtTime(1, Math.max(seconds * .65, seconds - .76))
  score.master.linearRampToValueAtTime(0, seconds)
  return ctx.startRendering()
}
