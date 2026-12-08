// The thread's sounds (Leo, 2026-12-08: "can we even do sound (off by
// default)", then "use the signature imessage sounds", then a video of
// them to go by): made with Web Audio after the two Messages plays inside
// a conversation, to their measure. The pitch and loudness of each were
// read off a recording every 10ms and are written below as curves: a
// message sent holds near 350Hz as it swells, glides up to 456Hz at its
// loudest, and rings out there, a third of a second in all; one arriving
// is the same turned over, from 392Hz down to 286Hz, a little longer.
// Both are almost pure tones, with a faint overtone two octaves up. A
// tapback is a small pop of my own. They are not Apple's recordings, which
// are theirs and are not in this repo.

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

/** A curve: [seconds from the start, value] pairs. */
type Curve = [number, number][]

/** One sine whose pitch and loudness each follow a curve. `times` is a
    multiple of the pitch (an overtone) and `loud` its loudest. */
function tone(pitch: Curve, level: Curve, loud: number, times = 1) {
  if (!ctx) return
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = "sine"
  osc.frequency.setValueAtTime(pitch[0][1] * times, t)
  for (const [at, hz] of pitch.slice(1))
    osc.frequency.linearRampToValueAtTime(hz * times, t + at)
  gain.gain.setValueAtTime(0, t)
  for (const [at, v] of level)
    gain.gain.linearRampToValueAtTime(v * loud, t + at)
  const end = level[level.length - 1][0]
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + end + 0.02)
}

// Sent: held, then up a major third in a tenth of a second, then held.
const OUT_PITCH: Curve = [
  [0, 340],
  [0.05, 350],
  [0.14, 358],
  [0.16, 383],
  [0.18, 416],
  [0.2, 433],
  [0.22, 458],
  [0.34, 454],
]
const OUT_LEVEL: Curve = [
  [0.02, 0.02],
  [0.06, 0.08],
  [0.1, 0.2],
  [0.14, 0.45],
  [0.16, 0.72],
  [0.18, 1],
  [0.2, 0.73],
  [0.22, 0.33],
  [0.25, 0.23],
  [0.28, 0.09],
  [0.31, 0.027],
  [0.34, 0],
]
// Received: held, then down a fourth and a bit, and a longer ring.
const IN_PITCH: Curve = [
  [0, 392],
  [0.06, 388],
  [0.1, 372],
  [0.14, 346],
  [0.16, 339],
  [0.2, 288],
  [0.44, 282],
]
const IN_LEVEL: Curve = [
  [0.02, 0.04],
  [0.06, 0.13],
  [0.1, 0.44],
  [0.13, 0.82],
  [0.16, 0.94],
  [0.19, 0.75],
  [0.23, 1],
  [0.26, 0.75],
  [0.3, 0.44],
  [0.34, 0.19],
  [0.38, 0.07],
  [0.44, 0],
]

export function chime(kind: "out" | "in" | "tap") {
  if (!ctx || ctx.state !== "running") return
  if (kind === "out") {
    tone(OUT_PITCH, OUT_LEVEL, 0.16)
    tone(OUT_PITCH, OUT_LEVEL, 0.004, 4)
  } else if (kind === "in") {
    tone(IN_PITCH, IN_LEVEL, 0.16)
    tone(IN_PITCH, IN_LEVEL, 0.004, 4)
  } else {
    tone(
      [
        [0, 620],
        [0.04, 880],
      ],
      [
        [0.008, 1],
        [0.09, 0],
      ],
      0.06
    )
  }
}
