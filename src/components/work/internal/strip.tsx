import { useState } from "react"
import { useDriftStrip, usePicture } from "@/components/work/claude/media"
import { Lightbox } from "@/components/work/stickers/lightbox"
import type { Shot } from "@/components/work/stickers/lightbox"

// /work/internal's overview strip, where the other projects have their
// clips: the Figma file's own frames, each view on its device as the file
// presents it (Leo, 2026-12-03: "can the overview hscroll show them with
// their devices like in the figma file"; for an hour they were the views
// alone): a MacBook on black with the app open in a browser, in dark and in
// light, as pictures exported from the file (public/work/internal/devices/,
// at two widths), in one drifting row. A tile, its number and name over it,
// and the lightbox are the Sticker Tool's strip's (stickers/audit.tsx,
// `.stka-*`); a tile is the frames' black until its picture is there.

const W = 1656
const H = 971

const VIEWS = [
  ["apps", "My Apps"],
  ["home", "Home"],
  ["leads", "Leads"],
  ["board", "Board"],
  ["profile", "Profile"],
  ["documents", "Documents"],
] as const

type Screen = { id: string; n: number; name: string; alt: string }

// Dark and light by turns, so the row shows both from its start; then the
// dialog, which the file draws in dark alone.
const SCREENS: Array<Screen> = [
  ...[0, 1].flatMap((round) =>
    VIEWS.map(([slug, name], i) => {
      const theme = (i + round) % 2 ? "light" : "dark"
      return {
        id: `${slug}-${theme}`,
        n: round * VIEWS.length + i + 1,
        name: `${name}, ${theme}`,
        alt: `Internal’s ${name} view in its ${theme} theme, in a browser on a MacBook, as the design file presents it.`,
      }
    })
  ),
  {
    id: "new-lead-dark",
    n: VIEWS.length * 2 + 1,
    name: "New Lead, dark",
    alt: "Internal’s Add new lead dialog in its dark theme, in a browser on a MacBook, as the design file presents it.",
  },
]

const two = (n: number) => String(n).padStart(2, "0")
const fileOf = (id: string) => `/work/internal/devices/${id}`
const small = (id: string) => `${fileOf(id)}-720.webp`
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
        style={{ backgroundColor: "#000" }}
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
          srcSet={landed ? `${small(id)} 720w, ${file}.webp 1656w` : undefined}
          data-arrived={arrived || undefined}
          sizes="341px"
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
        The views as I presented them, each in dark and in light
      </figcaption>
      <Lightbox shots={SHOTS} at={open} go={setOpen} />
    </figure>
  )
}
