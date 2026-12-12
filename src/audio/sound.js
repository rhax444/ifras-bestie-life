// Procedurally synthesised sound effects + music, played through Howler.js.
// No audio files to download: every sound is synthesised (synth.js) into a tiny WAV.
import { Howl, Howler } from 'howler'
import { recipes, MUSIC, FINALE, renderSong } from './synth'

// ---- Pre-rendering ----
// Synthesising every sound and both songs takes most of a second, which used to freeze the game when
// Start was pressed (and again at the finale). Now a background worker renders them all as soon as the
// page loads; anything not ready yet when it's needed is simply rendered on the spot, exactly as before.
const ready = {}
const toUrl = (buf) => URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))
const get = (name, make) => ready[name] || (ready[name] = toUrl(make()))

if (typeof window !== 'undefined' && typeof Worker !== 'undefined') {
  try {
    const worker = new Worker(new URL('./synth.worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = (e) => {
      const { name, buf, done } = e.data
      if (done) return worker.terminate()
      if (!ready[name]) ready[name] = toUrl(buf)
    }
    worker.onerror = () => worker.terminate()
  } catch { /* no worker support: sounds are rendered when first needed */ }
}

class AudioManager {
  sounds = {}
  music = null
  finale = null
  ready = false
  musicOn = true
  lastStep = 0

  init() {
    if (this.ready) return
    for (const [name, make] of Object.entries(recipes)) {
      this.sounds[name] = new Howl({ src: [get(name, make)], format: ['wav'], volume: name === 'step' ? 0.35 : 0.8 })
    }
    this.music = new Howl({ src: [get('music', () => renderSong(MUSIC))], format: ['wav'], loop: true, volume: 0 })
    this.ready = true
  }

  play(name, opts = {}) {
    if (!this.ready) return
    const s = this.sounds[name]
    if (!s) return
    const id = s.play()
    if (opts.rate) s.rate(opts.rate, id)
    if (opts.volume !== undefined) s.volume(opts.volume, id)
  }

  step() {
    const now = performance.now()
    if (now - this.lastStep < 120) return
    this.lastStep = now
    this.play('step', { rate: 0.85 + Math.random() * 0.4 })
  }

  talk() {
    this.play('talk', { rate: 0.8 + Math.random() * 0.6, volume: 0.5 })
  }

  startMusic() {
    if (!this.ready || !this.musicOn) return
    const m = this.finale && this.finale.playing() ? null : this.music
    if (m && !m.playing()) { m.play(); m.fade(0, 0.5, 1500) }
  }

  setMusic(on) {
    this.musicOn = on
    if (!this.ready) return
    const active = this.finale && this.finaleActive ? this.finale : this.music
    if (on) { if (!active.playing()) active.play(); active.fade(active.volume(), 0.5, 600) }
    else active.pause()
  }

  playFinaleMusic() {
    if (!this.ready) return
    if (!this.finale) this.finale = new Howl({ src: [get('finale', () => renderSong(FINALE))], format: ['wav'], loop: true, volume: 0 })
    this.finaleActive = true
    this.music.fade(this.music.volume(), 0, 1200)
    setTimeout(() => this.music.pause(), 1300)
    if (this.musicOn) { this.finale.play(); this.finale.fade(0, 0.55, 2000) }
  }

  resetMusic() {
    if (!this.ready) return
    this.finaleActive = false
    if (this.finale) this.finale.stop()
    if (this.musicOn) { if (!this.music.playing()) this.music.play(); this.music.fade(0, 0.5, 1500) }
  }

  setMuted(m) {
    Howler.mute(m)
  }
}

export const audio = new AudioManager()
