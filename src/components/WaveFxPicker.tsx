import { useSyncExternalStore } from "react"
import { TbChevronLeft, TbChevronRight } from "react-icons/tb"
import { notify } from "@/components/ui/toast"
import {
  WAVE_LOOKS,
  loadWave,
  setWaveFx,
  wave,
  waveFx,
  wavesOn,
} from "@/lib/wave"

const CHANGED = "wave-fx"
const listen = (fn: () => void) => {
  window.addEventListener(CHANGED, fn)
  return () => window.removeEventListener(CHANGED, fn)
}

/**
 * TEMPORARY, and only in dev (`import.meta.env.DEV`): a pill at the bottom
 * left of the window that cycles the wave's look (`WAVE_LOOKS` in
 * src/lib/wave.ts) for Leo to pick one (2026-12-04). Each change sends a wave
 * over the page from the pill, so the look can be seen at once. Take it out,
 * with the looks not chosen, once he has picked.
 */
export function WaveFxPicker() {
  // (Read from the browser once running; the server draws nothing.)
  const at = useSyncExternalStore(listen, waveFx, () => null)
  if (at === null) return null
  const go = (step: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const next = (at + step + WAVE_LOOKS.length) % WAVE_LOOKS.length
    setWaveFx(next)
    window.dispatchEvent(new Event(CHANGED))
    notify(`Wave look: ${WAVE_LOOKS[next].name}`)
    if (!wavesOn()) return
    const source = e.currentTarget
    const focus = e.nativeEvent
    void loadWave().then(() =>
      // (A change that changes nothing, so the wave is drawn whole, as a
      // switch's is, and not as a glow alone.)
      wave(document.getElementById("app"), () => undefined, {
        source,
        focus,
        gatherGlow: 0,
        gatherDots: 0,
        holdScale: 5,
      })
    )
  }
  return (
    <div
      data-wave-manual
      data-wave-hover="off"
      className="fixed bottom-6 left-6 z-50 flex items-center gap-1 rounded-full bg-card p-1 text-xs shadow-lg [corner-shape:round]"
    >
      <button
        type="button"
        aria-label="Previous wave look"
        className="grid size-7 place-items-center rounded-full [corner-shape:round] hover:bg-background"
        onClick={(e) => go(-1, e)}
      >
        <TbChevronLeft aria-hidden />
      </button>
      <span className="min-w-24 text-center">
        {WAVE_LOOKS[at].name}
        <span className="text-muted-foreground">
          {" "}
          {at + 1}/{WAVE_LOOKS.length}
        </span>
      </span>
      <button
        type="button"
        aria-label="Next wave look"
        className="grid size-7 place-items-center rounded-full [corner-shape:round] hover:bg-background"
        onClick={(e) => go(1, e)}
      >
        <TbChevronRight aria-hidden />
      </button>
    </div>
  )
}
