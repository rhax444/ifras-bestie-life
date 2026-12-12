// Renders every sound effect and both songs off the main thread, then hands each WAV back.
import { recipes, MUSIC, FINALE, renderSong } from './synth'

const send = (name, buf) => self.postMessage({ name, buf }, [buf])
for (const [name, make] of Object.entries(recipes)) send(name, make())
send('music', renderSong(MUSIC))
send('finale', renderSong(FINALE))
self.postMessage({ done: true })
