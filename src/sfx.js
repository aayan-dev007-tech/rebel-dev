// Procedural Web Audio API Sound Effects Engine for Rebel-Dev
// Generates metallic sword clashes, crimson ember shimmer, Apple-like harmonic chime,
// subtle typewriter key ticks, tyre drift screech, and crisp UI micro-interactions.

class SoundEngine {
  constructor() {
    this.ctx = null
    this.muted = false
    this.unlocked = false
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.unlocked = true
    }
    return this.ctx
  }

  setMuted(value) {
    this.muted = Boolean(value)
    if (!this.muted) {
      this.init()
    }
  }

  isMuted() {
    return this.muted
  }

  // 1. Metallic Sword Clash (FM synthesis + high-pass noise burst)
  playSwordClash(intensity = 1.0) {
    if (this.muted) return
    const ctx = this.init()
    if (!ctx || ctx.state !== 'running') return

    const now = ctx.currentTime

    // Metallic ring partials (inharmonic ratios for steel blade resonance)
    const freqs = [1180, 1790, 2640, 3890]
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(freq * (0.98 + Math.random() * 0.04), now)
      osc.frequency.exponentialRampToValueAtTime(freq * 0.86, now + 0.42)

      const peak = (0.14 / (idx + 1)) * intensity
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.linearRampToValueAtTime(peak, now + 0.006)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35 + idx * 0.05)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.55)
    })

    // Crisp steel scrape transient (filtered white noise)
    const bufferSize = Math.floor(ctx.sampleRate * 0.16)
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.04))
    }

    const noise = ctx.createBufferSource()
    noise.buffer = noiseBuffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(3200, now)
    filter.Q.setValueAtTime(2.4, now)

    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.22 * intensity, now)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16)

    noise.connect(filter)
    filter.connect(noiseGain)
    noiseGain.connect(ctx.destination)
    noise.start(now)
  }

  // 2. Crimson Ember Dissolution / Defeat Whoosh
  playEmberDissolve() {
    if (this.muted) return
    const ctx = this.init()
    if (!ctx || ctx.state !== 'running') return

    const now = ctx.currentTime

    // Low sub thud
    const sub = ctx.createOscillator()
    const subGain = ctx.createGain()
    sub.type = 'sine'
    sub.frequency.setValueAtTime(115, now)
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.48)
    subGain.gain.setValueAtTime(0.22, now)
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5)
    sub.connect(subGain)
    subGain.connect(ctx.destination)
    sub.start(now)
    sub.stop(now + 0.52)

    // Rising airy ember shimmer
    const shimmerFreqs = [880, 1320, 1760, 2340]
    shimmerFreqs.forEach((f, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(f, now + i * 0.04)
      osc.frequency.exponentialRampToValueAtTime(f * 1.35, now + 0.65 + i * 0.05)

      gain.gain.setValueAtTime(0.0001, now + i * 0.04)
      gain.gain.linearRampToValueAtTime(0.035, now + 0.12 + i * 0.04)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72 + i * 0.05)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.04)
      osc.stop(now + 0.8 + i * 0.05)
    })
  }

  // 3. Apple-Style Glossy Brand Reveal Chord (warm glass harmonic swell)
  playBrandReveal() {
    if (this.muted) return
    const ctx = this.init()
    if (!ctx || ctx.state !== 'running') return

    const now = ctx.currentTime
    // D minor 9 / cinematic glass chord (D3, A3, E4, F4, A4)
    const notes = [146.83, 220.0, 329.63, 349.23, 440.0]

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = i === 0 ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(freq, now)

      const peak = i === 0 ? 0.14 : 0.065
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.linearRampToValueAtTime(peak, now + 0.18 + i * 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 1.5)
    })
  }

  // 4. Smooth Whoosh when Rebel-Dev docks to top-left header
  playDockWhoosh() {
    if (this.muted) return
    const ctx = this.init()
    if (!ctx || ctx.state !== 'running') return

    const now = ctx.currentTime
    const bufferSize = Math.floor(ctx.sampleRate * 0.45)
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI)
      data[i] = (Math.random() * 2 - 1) * env
    }

    const noise = ctx.createBufferSource()
    noise.buffer = noiseBuffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(280, now)
    filter.frequency.exponentialRampToValueAtTime(1150, now + 0.22)
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.45)
    filter.Q.setValueAtTime(1.8, now)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.14, now + 0.16)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start(now)
  }

  // 5. Crisp Soft Typewriter Key Tick
  playTypeTick() {
    if (this.muted) return
    const ctx = this.init()
    if (!ctx || ctx.state !== 'running') return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(720 + Math.random() * 140, now)
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.024)

    gain.gain.setValueAtTime(0.024, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.03)
  }

  // 6. Tyre Drift Screech + Pneumatic Shift (for Dark/Light Wheel Switch)
  playTyreDrift() {
    if (this.muted) return
    const ctx = this.init()
    if (!ctx || ctx.state !== 'running') return

    const now = ctx.currentTime

    // High-pitched rubber squeal sweep
    const squeal = ctx.createOscillator()
    const squealGain = ctx.createGain()
    squeal.type = 'sawtooth'
    squeal.frequency.setValueAtTime(920, now)
    squeal.frequency.linearRampToValueAtTime(1480, now + 0.16)
    squeal.frequency.exponentialRampToValueAtTime(680, now + 0.48)

    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.setValueAtTime(1350, now)
    bp.Q.setValueAtTime(5.5, now)

    squealGain.gain.setValueAtTime(0.001, now)
    squealGain.gain.linearRampToValueAtTime(0.065, now + 0.06)
    squealGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5)

    squeal.connect(bp)
    bp.connect(squealGain)
    squealGain.connect(ctx.destination)
    squeal.start(now)
    squeal.stop(now + 0.52)

    // Subtle mechanical lock click at theme switch moment (260ms)
    const click = ctx.createOscillator()
    const clickGain = ctx.createGain()
    click.type = 'triangle'
    click.frequency.setValueAtTime(420, now + 0.25)
    click.frequency.exponentialRampToValueAtTime(140, now + 0.31)
    clickGain.gain.setValueAtTime(0.08, now + 0.25)
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32)
    click.connect(clickGain)
    clickGain.connect(ctx.destination)
    click.start(now + 0.25)
    click.stop(now + 0.33)
  }

  // 7. Subtle Tactile Hover / Click Pop for Tiles & Buttons
  playUiTick(pitch = 620) {
    if (this.muted) return
    const ctx = this.init()
    if (!ctx || ctx.state !== 'running') return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(pitch, now)
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.65, now + 0.035)

    gain.gain.setValueAtTime(0.032, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.04)
  }
}

export const sfx = new SoundEngine()
