import { useLayoutEffect, useRef, useState } from "react"
import { Lightbox } from "@/components/work/stickers/lightbox"
import type { Shot } from "@/components/work/stickers/lightbox"
import { PAINS, ROUNDS, painShot } from "@/components/work/stickers/figures"

// Two of the Sticker Tool's segments on the Stage, as bentos (Leo,
// 2026-12-10: "after the stickers tool overview, lets have all the before
// shots with annotations, the annotations dont need to annimate, just have
// them in the stage gutters with arrows to the bento their mentioning, then
// the explorations segment as bento also"). Styles: src/stage-stickers.css
// (`.stkbb*`, `.stkx*`).

const SHOTS: Array<Shot> = PAINS.map(painShot)
// Which gutter a screen's note is in: the nearer one, five to a side.
const LEFT = [0, 1, 3, 6, 8]
const RIGHT = [2, 4, 5, 7, 9]

type Line = { d: string }

/**
 * Before: the old tool's ten screens as one bento, the audit's six steps
 * over its four findings, with the team's finding for each as a card in the
 * Stage's gutters and an arrow from the card to its screen. Nothing plays:
 * the cards are simply there. The words are the team's, as the docs' Before
 * figures have them. A press on a screen opens it large with its finding
 * whole, since a card shows only its first lines.
 */
export function BeforeBento() {
  const root = useRef<HTMLDivElement>(null)
  const [lines, setLines] = useState<Array<Line>>([])
  const [open, setOpen] = useState<number | null>(null)
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const measure = () => {
      const ground = el.getBoundingClientRect()
      const k = ground.width / (el.offsetWidth || 1) || 1
      const next: Array<Line> = []
      PAINS.forEach((_, i) => {
        const card = el.querySelector(`[data-card="${i}"]`)
        const tile = el.querySelector(`[data-tile="${i}"]`)
        if (!card || !tile) return
        const c = card.getBoundingClientRect()
        const t = tile.getBoundingClientRect()
        if (!c.width || !t.width) return
        const left = c.left < t.left
        // From the card's inner edge to a point just inside its screen.
        const x1 = ((left ? c.right : c.left) - ground.left) / k
        const y1 = (c.top + Math.min(c.height / 2, 22) - ground.top) / k
        const x2 = ((left ? t.left + 14 : t.right - 14) - ground.left) / k
        const y2 = (t.top + t.height / 2 - ground.top) / k
        // One smooth arc, bowing a little.
        const mx = (x1 + x2) / 2
        const my = (y1 + y2) / 2
        const len = Math.hypot(x2 - x1, y2 - y1) || 1
        const bow = Math.min(28, len * 0.14) * (i % 2 ? 1 : -1)
        const cx = mx - ((y2 - y1) / len) * bow
        const cy = my + ((x2 - x1) / len) * bow
        next.push({
          d: `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        })
      })
      setLines(next)
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const card = (i: number) => (
    <li key={i} data-card={i}>
      <b>
        <i>{String(i + 1).padStart(2, "0")}</i>
        {PAINS[i].name}
      </b>
      <span>{PAINS[i].text}</span>
    </li>
  )
  return (
    <div ref={root} className="stkbb">
      <ol className="stkbb-notes" aria-label="The team’s findings, left">
        {LEFT.map(card)}
      </ol>
      <div className="stkbb-grid">
        {PAINS.map((pain, i) => (
          <button
            key={pain.slide}
            type="button"
            data-tile={i}
            data-step={pain.name.startsWith("Step") ? "" : undefined}
            aria-label={`Open large: ${pain.name}`}
            onClick={() => setOpen(i)}
          >
            <img src={SHOTS[i].src} alt={SHOTS[i].alt} draggable={false} />
            <i>{String(i + 1).padStart(2, "0")}</i>
          </button>
        ))}
      </div>
      <ol className="stkbb-notes" aria-label="The team’s findings, right">
        {RIGHT.map(card)}
      </ol>
      <svg className="stkbb-ink" aria-hidden>
        <defs>
          <marker
            id="stkbb-head"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M1 1.5 8.5 5 1 8.5" />
          </marker>
        </defs>
        {lines.map((line, i) => (
          <path key={i} d={line.d} markerEnd="url(#stkbb-head)" />
        ))}
      </svg>
      <Lightbox shots={SHOTS} at={open} go={setOpen} />
    </div>
  )
}

const FRAMES: Array<Shot> = ROUNDS.map((round) => ({
  src: round.src,
  width: round.width,
  height: round.height,
  alt: `${round.name}: ${round.text}`,
  label: round.name,
  text: round.text,
}))

/** Explorations: the file's four earlier frames as one bento, two by two,
    each named at its top left; a press opens one large with its line. */
export function RoundsBento() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <div className="stkx">
      {FRAMES.map((frame, i) => (
        <button
          key={frame.src}
          type="button"
          aria-label={`Open large: ${frame.label}`}
          onClick={() => setOpen(i)}
        >
          <img src={frame.src} alt={frame.alt} draggable={false} />
          <span>{frame.label}</span>
        </button>
      ))}
      <Lightbox shots={FRAMES} at={open} go={setOpen} />
    </div>
  )
}
