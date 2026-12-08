// The thread's sounds (Leo, 2026-12-08: "can we even do sound (off by
// default)"): a soft rising note as one of his messages goes, two small
// notes as one arrives, and a tick for a tapback. They are made here with
// Web Audio, a sine or two under a quick envelope: no files, and not
// Apple's own sounds, which are theirs.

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

/** One soft note: from `from` Hz to `to`, `at` seconds from now, `len` long. */
function note(from: number, to: number, at: number, len: number, loud: number) {
  if (!ctx) return
  const t = ctx.currentTime + at
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = "sine"
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + len * 0.6)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(loud, t + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + len + 0.02)
}

export function chime(kind: "out" | "in" | "tap") {
  if (!ctx || ctx.state !== "running") return
  if (kind === "out") note(520, 880, 0, 0.16, 0.07)
  else if (kind === "in") {
    note(784, 784, 0, 0.22, 0.06)
    note(1175, 1175, 0.085, 0.3, 0.05)
  } else note(1480, 1320, 0, 0.07, 0.035)
}
