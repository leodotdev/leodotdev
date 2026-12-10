import { useEffect, useRef } from "react"
import { useNoteSink } from "@/components/work/claude/note-sink"
import { PAINS, ROUNDS, painShot } from "@/components/work/stickers/figures"
import { useRaise } from "@/components/stage/raise"

// Two of the Sticker Tool's segments on the Stage, as bentos (Leo,
// 2026-12-10: "after the stickers tool overview, lets have all the before
// shots with annotations, the annotations dont need to annimate, just have
// them in the stage gutters with arrows to the bento their mentioning, then
// the explorations segment as bento also"). A press on a screen brings it
// up large in the Stage and another puts it back (`useRaise`): no lightbox.
// Styles: src/stage-stickers.css (`.stkbb*`, `.stkx*`).

const SHOTS = PAINS.map(painShot)
// Which gutter a screen's note is in: the nearer one, five to a side.
const LEFT = [0, 1, 3, 6, 8]
const two = (n: number) => String(n).padStart(2, "0")
const PINS = PAINS.map((pain, i) => ({
  title: pain.name,
  text: pain.text,
  mark: two(i + 1),
  on: `[data-tile="${i}"]`,
  side: LEFT.includes(i) ? ("left" as const) : ("right" as const),
}))

/**
 * Before: the old tool's ten screens as one bento, the audit's six steps
 * over its four findings. The team's finding for each is a note in the
 * Stage's gutters with an arrow to its screen, the Stage's own kind
 * (`Annotated` in notes.tsx, which takes them through the note sink). The
 * words are the team's, as the docs' Before figures have them.
 */
export function BeforeBento() {
  const root = useRef<HTMLDivElement>(null)
  const pinsTo = useNoteSink()?.pins
  useEffect(() => pinsTo?.(PINS), [pinsTo])
  useRaise(root, "[data-tile]")
  return (
    <div ref={root} className="stkbb-grid">
      {PAINS.map((pain, i) => (
        <button
          key={pain.slide}
          type="button"
          data-tile={i}
          data-step={pain.name.startsWith("Step") ? "" : undefined}
          aria-label={`Show large: ${pain.name}`}
        >
          <img src={SHOTS[i].src} alt={SHOTS[i].alt} draggable={false} />
          <i>{two(i + 1)}</i>
        </button>
      ))}
    </div>
  )
}

/** Explorations: the file's four earlier frames as one bento, two by two,
    each named at its top left; a press brings one up large. */
export function RoundsBento() {
  const root = useRef<HTMLDivElement>(null)
  useRaise(root, "button")
  return (
    <div ref={root} className="stkx">
      {ROUNDS.map((round) => (
        <button
          key={round.src}
          type="button"
          aria-label={`Show large: ${round.name}`}
        >
          <img
            src={round.src}
            alt={`${round.name}: ${round.text}`}
            draggable={false}
          />
          <span>{round.name}</span>
        </button>
      ))}
    </div>
  )
}
