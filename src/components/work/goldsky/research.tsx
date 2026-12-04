import { useState } from "react"
import { useDriftStrip, usePicture } from "@/components/work/claude/media"
import { Lightbox } from "@/components/work/stickers/lightbox"
import type { Shot } from "@/components/work/stickers/lightbox"

// /work/goldsky's research, on its overview, in a strip that scrolls
// sideways as the other projects' do (Leo, 2026-12-04: "research should be
// part h scroll overview for goldsky"; it was a tab of its own, the board
// as one picture). The tiles are his board, the PDF of his FigJam he sent
// with the file, cut into its pieces by a script kept outside the repo:
// his notes, then each state he wireframed under its own notes, a tile to
// a wireframe (public/work/goldsky/research/<id>.webp, 1354px tall, and
// <id>-640.webp for the strip). Every tile is the same height on the
// board, its piece centered in it, so all are drawn at one scale. The
// names are the board's own headings; a state's second and later
// wireframes are named for what they try, after it, so each name fits on
// one line over its tile.

type Piece = {
  id: string
  name: string
  alt: string
  /** Its width at the tile's 1354px height. */
  width: number
  /** The average of its picture, which the tile wears until it is there. */
  tone: string
}

const PIECES: Array<Piece> = [
  {
    id: "notes",
    name: "Notes",
    width: 677,
    tone: "f4f4f4",
    alt: "Leo’s notes: make it in Goldsky’s style; in-app doesn’t quite make sense, maybe more public, on the website side of things; similar flows (Etherscan, Ethplorer, Dora, Blockscout, Blockchair, Zapper); understand how people search a network, as Google and iOS search do; bookmarks or favorites; fonts (Akkurat Mono, Inter, Acid Grotesk); light and dark themes would be nice to have.",
  },
  {
    id: "idle",
    name: "Idle State",
    width: 982,
    tone: "f7f8f8",
    alt: "Idle state notes (a bento of metrics, which may take away from search; recent searches or trending; market charts, heatmaps, activity; a mix; or nothing until focus, flat like Google) over a wireframe of the field above six metrics.",
  },
  {
    id: "idle-recent",
    name: "Recent & Trending",
    width: 982,
    tone: "fbfcfc",
    alt: "A wireframe of the idle state with recent addresses and domains, and a trending domain, under the field.",
  },
  {
    id: "idle-charts",
    name: "Charts & Activity",
    width: 982,
    tone: "f9fbfb",
    alt: "A wireframe of the idle state with a chart, a heatmap of markets, and a grid of activity under the field.",
  },
  {
    id: "idle-flat",
    name: "Flat",
    width: 982,
    tone: "fdfdfd",
    alt: "A wireframe of the idle state kept flat: the logo over the field and nothing else.",
  },
  {
    id: "focus",
    name: "Focus State",
    width: 975,
    tone: "f9fbfb",
    alt: "Focus state notes (recent or trending, a contextual mix) over a wireframe of the focused field with recent and trending addresses in its dropdown.",
  },
  {
    id: "focus-metrics",
    name: "With Metrics",
    width: 975,
    tone: "f9fafb",
    alt: "A wireframe of the focused field’s dropdown with recent and trending addresses over three metrics.",
  },
  {
    id: "partial",
    name: "Partial Results State",
    width: 971,
    tone: "f8f9fa",
    alt: "Partial results notes (group the ENS domain if there is one, highlight the match, how fuzzy, start showing rich details on a match) over a wireframe of an address typed and vitalik.eth matched.",
  },
  {
    id: "partial-rich",
    name: "Rich Details",
    width: 971,
    tone: "f9fbfb",
    alt: "A wireframe of the matched address showing three metrics already, under the field.",
  },
  {
    id: "address",
    name: "Address/Domain Page",
    width: 982,
    tone: "f5f6f6",
    alt: "Address page notes (“explore” instead of “search”; the overview is top balances and recent activity) over a wireframe of a domain’s page with Overview, Portfolio, and Activity tabs and its wallet and recent tables.",
  },
]

const HIGH = 1354
/** The tile's height in the strip, in px. */
const TILE = 320
const two = (n: number) => String(n).padStart(2, "0")
const fileOf = (id: string) => `/work/goldsky/research/${id}`
const small = (id: string) => `${fileOf(id)}-640.webp`
const labelOf = (n: number, name: string) =>
  `${two(n)} / ${two(PIECES.length)}\u2002${name}`

function Tile({
  piece,
  n,
  onOpen,
}: {
  piece: Piece
  n: number
  onOpen: () => void
}) {
  const file = fileOf(piece.id)
  // (No address until the page has landed, as the other strips' pictures
  // have none: see `usePicture`.)
  const { picture, landed, arrived } = usePicture(file, small(piece.id))
  return (
    <li
      className="stka-item gsr-item"
      aria-label={piece.name}
      style={{ width: (piece.width * TILE) / HIGH }}
    >
      <span aria-hidden className="stka-name">
        {labelOf(n, piece.name)}
      </span>
      {/* A press opens it large. Not a `<button>`: the strip is grabbed by
          its tiles, and leaves a press on a button alone. */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`Open ${piece.name} large`}
        className="amor-tile stka-slide gsr-tile"
        style={{
          backgroundColor: `#${piece.tone}`,
          aspectRatio: `${piece.width} / ${HIGH}`,
        }}
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return
          e.preventDefault()
          onOpen()
        }}
      >
        <img
          ref={picture}
          src={landed ? small(piece.id) : undefined}
          srcSet={
            landed
              ? `${small(piece.id)} ${Math.round((piece.width * 640) / HIGH)}w, ${file}.webp ${piece.width}w`
              : undefined
          }
          data-arrived={arrived || undefined}
          sizes={`${Math.round((piece.width * TILE) / HIGH)}px`}
          width={piece.width}
          height={HIGH}
          alt={piece.alt}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>
    </li>
  )
}

const SHOTS: Array<Shot> = PIECES.map((piece, i) => ({
  src: `${fileOf(piece.id)}.webp`,
  width: piece.width,
  height: HIGH,
  alt: piece.alt,
  label: labelOf(i + 1, piece.name),
}))

const NUMBERED = PIECES.map((piece, i) => ({ piece, n: i + 1 }))

/**
 * Leo's board, a tile to each piece, in one row as wide as the window that
 * drifts and can be dragged and thrown (`useDriftStrip`); a press on a tile
 * opens it large (`Lightbox`), with arrows to the others.
 */
export function ResearchStrip() {
  const { strip, items } = useDriftStrip(NUMBERED)
  const [open, setOpen] = useState<number | null>(null)
  return (
    // (96px under it, before the list of contents, as on every overview.)
    <figure className="mb-24 flex flex-col gap-3">
      <ul
        ref={strip}
        aria-label="Research"
        tabIndex={0}
        className="amor-strip bleed scrollbar-hide flex cursor-grab gap-8 overflow-x-auto data-[dragging]:cursor-grabbing data-[dragging]:select-none"
      >
        {items.map(({ piece, n }) => (
          <Tile
            key={piece.id}
            piece={piece}
            n={n}
            onOpen={() => setOpen(n - 1)}
          />
        ))}
      </ul>
      <figcaption className="text-xs text-muted-foreground">
        My research for the exercise: notes on where an explorer belongs, then
        wireframes of each state
      </figcaption>
      <Lightbox shots={SHOTS} at={open} go={setOpen} />
    </figure>
  )
}
