// Generate the batman sound pack. Plain 16-bit PCM mono WAVs.
// Each sound is short (<1s) and designed to be low-volume by default.
// Run: bun run scripts/gen-sounds.ts

import { mkdir, writeFile } from "fs/promises"
import { existsSync } from "fs"
import path from "path"

const SAMPLE_RATE = 22050
const OUT_DIR = path.resolve(import.meta.dir, "..", "sounds")

function writeWav(filePath: string, samples: Int16Array) {
  const numChannels = 1
  const bitsPerSample = 16
  const byteRate = SAMPLE_RATE * numChannels * (bitsPerSample / 8)
  const blockAlign = numChannels * (bitsPerSample / 8)
  const dataSize = samples.length * 2
  const buffer = new ArrayBuffer(44 + dataSize)
  const view = new DataView(buffer)

  // RIFF header
  view.setUint8(0, "R".charCodeAt(0))
  view.setUint8(1, "I".charCodeAt(0))
  view.setUint8(2, "F".charCodeAt(0))
  view.setUint8(3, "F".charCodeAt(0))
  view.setUint32(4, 36 + dataSize, true)
  view.setUint8(8, "W".charCodeAt(0))
  view.setUint8(9, "A".charCodeAt(0))
  view.setUint8(10, "V".charCodeAt(0))
  view.setUint8(11, "E".charCodeAt(0))

  // fmt chunk
  view.setUint8(12, "f".charCodeAt(0))
  view.setUint8(13, "m".charCodeAt(0))
  view.setUint8(14, "t".charCodeAt(0))
  view.setUint8(15, " ".charCodeAt(0))
  view.setUint32(16, 16, true) // chunk size
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, numChannels, true)
  view.setUint32(24, SAMPLE_RATE, true)
  view.setUint32(28, byteRate, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, bitsPerSample, true)

  // data chunk
  view.setUint8(36, "d".charCodeAt(0))
  view.setUint8(37, "a".charCodeAt(0))
  view.setUint8(38, "t".charCodeAt(0))
  view.setUint8(39, "a".charCodeAt(0))
  view.setUint32(40, dataSize, true)

  for (let i = 0; i < samples.length; i++) {
    view.setInt16(44 + i * 2, samples[i]!, true)
  }

  return writeFile(filePath, new Uint8Array(buffer))
}

function envelope(t: number, attack: number, release: number, total: number) {
  if (t < attack) return t / attack
  const r = total - release
  if (t > r) return Math.max(0, 1 - (t - r) / release)
  return 1
}

// thwip: 200ms high-to-low frequency sweep, like a batarang whoosh
function genThwip(): Int16Array {
  const duration = 0.2
  const total = Math.floor(SAMPLE_RATE * duration)
  const out = new Int16Array(total)
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE
    const f = 1200 - 800 * (i / total)
    const env = envelope(i / SAMPLE_RATE, 0.02, 0.18, duration)
    const sample = Math.sin(2 * Math.PI * f * t) * 0.35 * env
    out[i] = Math.round(sample * 32767)
  }
  return out
}

// thunder: 600ms low rumble with noise, fading
function genThunder(): Int16Array {
  const duration = 0.6
  const total = Math.floor(SAMPLE_RATE * duration)
  const out = new Int16Array(total)
  let lastNoise = 0
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE
    const env = envelope(t, 0.05, 0.5, duration)
    const noise = Math.random() * 2 - 1
    const filtered = lastNoise * 0.85 + noise * 0.15
    lastNoise = filtered
    const rumble = Math.sin(2 * Math.PI * 55 * t) * 0.4
    const sample = (filtered * 0.6 + rumble * 0.4) * 0.4 * env
    out[i] = Math.round(sample * 32767)
  }
  return out
}

// grapple: 250ms metallic clank, two short bursts
function genGrapple(): Int16Array {
  const duration = 0.25
  const total = Math.floor(SAMPLE_RATE * duration)
  const out = new Int16Array(total)
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE
    const env = envelope(t, 0.005, 0.2, duration)
    const tone1 = Math.sin(2 * Math.PI * 1800 * t)
    const tone2 = Math.sin(2 * Math.PI * 2400 * t) * 0.5
    const sample = (tone1 + tone2) * 0.25 * env
    out[i] = Math.round(sample * 32767)
  }
  return out
}

async function main() {
  if (!existsSync(OUT_DIR)) await mkdir(OUT_DIR, { recursive: true })

  const tasks: Array<[string, Int16Array]> = [
    ["thwip.wav", genThwip()],
    ["thunder.wav", genThunder()],
    ["grapple.wav", genGrapple()],
  ]

  for (const [name, samples] of tasks) {
    const out = path.join(OUT_DIR, name)
    await writeWav(out, samples)
    console.log("wrote", out, samples.length, "samples")
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
