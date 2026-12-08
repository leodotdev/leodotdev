// The thread's sounds (Leo, 2026-12-08: "can we even do sound (off by
// default)", then "use the signature imessage sounds"): made after the two
// Messages plays inside a conversation, by ear and from memory, with Web
// Audio. A message sent is the whoosh: one note gliding up more than an
// octave, swelling as it goes and cut short, with a breath of noise rising
// under it. One arriving is the soft bloop, the same shape turned over: a
// rounder note falling. A tapback is a small pop. They are not Apple's
// recordings, which are theirs and are not in this repo.

let ctx: AudioContext | null = null

/** Start the audio, from the press that turns sound on (a browser only
    lets a page make sound once the visitor has pressed something). */
export function wakeSound() {
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
  } catch {
    ctx = null
  }
}

type Shape = {
  from: number
  to: number
  /** Seconds the glide takes, and the whole note. */
  glide: number
  len: number
  /** Seconds to its loudest, and how loud. */
  swell: number
  loud: number
  at?: number
}

/** One sine note gliding from one pitch to another under an envelope. */
function note({ from, to, glide, len, swell, loud, at = 0 }: Shape) {
  if (!ctx) return
  const t = ctx.currentTime + at
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = "sine"
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + glide)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(loud, t + swell)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + len + 0.02)
}

/** A breath of noise through a filter that rises with the whoosh. */
function breath(from: number, to: number, len: number, loud: number) {
  if (!ctx) return
  const t = ctx.currentTime
  const frames = Math.ceil(ctx.sampleRate * len)
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const band = ctx.createBiquadFilter()
  band.type = "bandpass"
  band.Q.value = 1.2
  band.frequency.setValueAtTime(from, t)
  band.frequency.exponentialRampToValueAtTime(to, t + len)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(loud, t + len * 0.7)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len)
  src.connect(band).connect(gain).connect(ctx.destination)
  src.start(t)
}

export function chime(kind: "out" | "in" | "tap") {
  if (!ctx || ctx.state !== "running") return
  if (kind === "out") {
    // The whoosh: up an octave and a half, loudest near the end, then gone.
    note({
      from: 392,
      to: 1245,
      glide: 0.2,
      len: 0.26,
      swell: 0.17,
      loud: 0.09,
    })
    note({
      from: 784,
      to: 2490,
      glide: 0.2,
      len: 0.24,
      swell: 0.17,
      loud: 0.018,
    })
    breath(900, 5200, 0.24, 0.025)
  } else if (kind === "in") {
    // The bloop: struck at once, falling a fifth, ringing a little.
    note({
      from: 1047,
      to: 698,
      glide: 0.11,
      len: 0.34,
      swell: 0.012,
      loud: 0.09,
    })
    note({
      from: 2094,
      to: 1396,
      glide: 0.11,
      len: 0.18,
      swell: 0.012,
      loud: 0.02,
    })
  } else {
    note({
      from: 880,
      to: 1320,
      glide: 0.04,
      len: 0.09,
      swell: 0.008,
      loud: 0.05,
    })
  }
}
