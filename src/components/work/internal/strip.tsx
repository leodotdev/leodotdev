import { useState } from "react"
import { useDriftStrip, usePicture } from "@/components/work/claude/media"
import { Lightbox } from "@/components/work/stickers/lightbox"
import type { Shot } from "@/components/work/stickers/lightbox"

// /work/internal's overview strip, where the other projects have their
// clips: the Figma file's views as pictures exported from it, each in dark
// and in light as the file draws them (public/work/internal/screens/, at
// two widths), in one drifting row. A tile, its number and name over it,
// its own color until its picture is there, and the lightbox are the
// Sticker Tool's strip's (stickers/audit.tsx, `.stka-*`).

const W = 1248
const H = 689

const VIEWS = [
  ["apps", "My Apps"],
  ["home", "Home"],
  ["leads", "Leads"],
  ["board", "Board"],
  ["profile", "Profile"],
  ["documents", "Documents"],
] as const

// Each picture's average color (worked out when the pictures were cut: a
// new export needs them again).
const TONES: Record<string, string> = {
  "apps-dark": "#141417",
  "apps-light": "#fcfcfe",
  "board-dark": "#1a1b1e",
  "board-light": "#f6f6f8",
  "documents-dark": "#1b1b1e",
  "documents-light": "#f5f5f8",
  "home-dark": "#17181a",
  "home-light": "#f9f9fa",
  "leads-dark": "#1c1c20",
  "leads-light": "#f4f4f7",
  "profile-dark": "#1c1d20",
  "profile-light": "#f4f4f6",
}

type Screen = { id: string; n: number; name: string; alt: string }

// Dark and light by turns, so the row shows both from its start.
const SCREENS: Array<Screen> = [0, 1].flatMap((round) =>
  VIEWS.map(([slug, name], i) => {
    const theme = (i + round) % 2 ? "light" : "dark"
    return {
      id: `${slug}-${theme}`,
      n: round * VIEWS.length + i + 1,
      name: `${name}, ${theme}`,
      alt: `Internal’s ${name} view in its ${theme} theme, as the design file draws it.`,
    }
  })
)

const two = (n: number) => String(n).padStart(2, "0")
const fileOf = (id: string) => `/work/internal/screens/${id}`
const small = (id: string) => `${fileOf(id)}-640.webp`
const FIRST = 5

/** Fetches the screens the page opens with, off the page (the row's hover). */
export function warmScreens() {
  for (const screen of SCREENS.slice(0, FIRST))
    new Image().src = small(screen.id)
}

function Tile({ id, n, name, alt, onOpen }: Screen & { onOpen: () => void }) {
  const file = fileOf(id)
  const { picture, landed, arrived } = usePicture(
    file,
    n <= FIRST ? small(id) : undefined
  )
  return (
    <li className="stka-item" aria-label={name}>
      <span aria-hidden className="stka-name">
        {two(n)} / {two(SCREENS.length)}&ensp;{name}
      </span>
      {/* (Not a `<button>`: the row is grabbed by its tiles.) */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`Open ${name}, large`}
        className="amor-tile stka-slide int-shot"
        style={{ backgroundColor: TONES[id] }}
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return
          e.preventDefault()
          onOpen()
        }}
      >
        <img
          ref={picture}
          src={landed ? `${file}.webp` : undefined}
          srcSet={landed ? `${small(id)} 640w, ${file}.webp 1248w` : undefined}
          data-arrived={arrived || undefined}
          sizes="362px"
          width={W}
          height={H}
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>
    </li>
  )
}

const SHOTS: Array<Shot> = SCREENS.map((screen) => ({
  src: `${fileOf(screen.id)}.webp`,
  width: W,
  height: H,
  alt: screen.alt,
  label: `${two(screen.n)} / ${two(SCREENS.length)}\u2002${screen.name}`,
  most: W,
}))

export function ScreensStrip() {
  const { strip, items } = useDriftStrip(SCREENS)
  const [open, setOpen] = useState<number | null>(null)
  return (
    <figure className="mb-12 flex flex-col gap-3">
      <ul
        ref={strip}
        aria-label="The app’s views"
        tabIndex={0}
        className="amor-strip bleed scrollbar-hide flex cursor-grab gap-8 overflow-x-auto data-[dragging]:cursor-grabbing data-[dragging]:select-none"
      >
        {items.map((screen) => (
          <Tile
            key={screen.id}
            {...screen}
            onOpen={() => setOpen(screen.n - 1)}
          />
        ))}
      </ul>
      <figcaption className="text-xs text-muted-foreground">
        The views as I designed them, each in dark and in light
      </figcaption>
      <Lightbox shots={SHOTS} at={open} go={setOpen} />
    </figure>
  )
}
