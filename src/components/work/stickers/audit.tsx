import { Dialog } from "@base-ui/react/dialog"
import { useState } from "react"
import { TbChevronLeft, TbChevronRight, TbX } from "react-icons/tb"
import { useDriftStrip } from "@/components/work/claude/media"

// /work/stickers' overview strip: the project's presentation, slide by
// slide, where the other projects' overviews have their clips. The slides
// are the Story Creation team's UX research into the old tool, which Leo
// was handed when he arrived to help design (Leo, 2026-12-02: "i didn't
// write the audit deck… it's what i received… it should look near exact to
// the deck"): so they are the deck's own slides, as pictures cut from the
// Figma file that keeps them (public/work/stickers/deck/, at two widths),
// not a redrawing, which is what stood here for a day. Nothing on the page
// says Leo wrote them.
//
// The old tool's screenshots are shown (Leo, 2026-12-02: "lets definitely
// show before shots where we can"), with two things covered in each: the
// browser's tabs, address, and bookmarks, which gave an internal address
// and a colleague's name, and that colleague's name and photo on the
// tool's blue bar.
//
// Each tile is numbered, as a chapter is in the bar (Leo, 2026-12-02: "for
// this and Amo, overview H scroll section should be numbered"), and is
// smaller than /work/amo's board ("the stickers tool overview hscroll
// slides can be smaller too"): 450px tall, where it was 720px.

type Slide = {
  id: string
  n: number
  name: string
  alt: string
  note?: { kind: Kind; title: string; text: string }
}
type Kind = "direction" | "concept" | "discovery"

// Under a slide, a note in Leo's voice (Leo, 2026-12-02: "i wouldn't mind
// trying annotations here too, telling my story"): green for what he was
// handed, red for what he did with it. A draft for him to correct. Each
// says only what he has said (a team with no designer, a brief dispatch, a
// rapid sprint, the deck handed to him) or what his design file shows.
const NOTES: Partial<Record<number, NonNullable<Slide["note"]>>> = {
  1: {
    kind: "discovery",
    title: "Where I came in",
    text: "The Story Creation team had no designer. I was dispatched to them briefly, and this deck was waiting: their own research into the tool they used every day.",
  },
  2: {
    kind: "discovery",
    title: "Six steps, four refreshes",
    text: "The team had already mapped what it took to deploy one sticker. I took the loop as the thing to shorten.",
  },
  3: {
    kind: "direction",
    title: "Became the Upload dialog",
    text: "Several stickers go in at once, each named, labelled, and ordered before any of them is added.",
  },
  4: {
    kind: "direction",
    title: "Became rows under a sticker",
    text: "A sticker opens in place to its assets, each with its tap order beside it.",
  },
  6: {
    kind: "direction",
    title: "Became tokens on the row",
    text: "Gatekeepers are added and removed where they are read, or for many stickers at once.",
  },
  8: {
    kind: "direction",
    title: "Became the tray preview",
    text: "I drew the tray beside the list, where a sticker is dragged to its place.",
  },
  11: {
    kind: "discovery",
    title: "The brief",
    text: "Five problems, named by the people who had them. In a rapid sprint, that was my brief.",
  },
  13: {
    kind: "direction",
    title: "Answered with drag and drop",
    text: "One sticker moves; the rest keep their order.",
  },
  14: {
    kind: "direction",
    title: "Answered with a search that filters",
    text: "The search takes filters as tokens, like “Tag includes heart”, across the whole catalog.",
  },
  15: {
    kind: "direction",
    title: "Answered with Bulk Edit",
    text: "Select any number of stickers and change their gatekeepers or status together.",
  },
  16: {
    kind: "direction",
    title: "Answered in the list",
    text: "Each asset has an Archive action, and each sticker a switch for its status.",
  },
  18: {
    kind: "discovery",
    title: "What the team asked for",
    text: "Their five proposals. I designed from them through three rounds.",
  },
  19: {
    kind: "direction",
    title: "The idea I kept closest",
    text: "The tray as people will see it, beside the list that changes it.",
  },
  20: {
    kind: "direction",
    title: "Became the catalog’s rows",
    text: "A chevron opens a sticker’s assets in place.",
  },
  22: {
    kind: "direction",
    title: "Tried in round 1",
    text: "My first round has a View as menu over the tray.",
  },
}

const refresh = (step: string, how: string) =>
  `${step}. The old tool, Inspirations, on its asset upload page. ${how}`

const SLIDES: Array<Slide> = [
  [
    "Current Sticker Tool",
    "Cover: FB Stories, Current Sticker Tool, beside phones showing stickers on stories.",
  ],
  [
    "Sticker Tool Deployment",
    "The six steps to deploy one sticker, round in a loop: 1 upload new sticker, 2 add tap state variants, 3 add sticker labels, 4 assign gatekeeper, 5 assign sticker collection, 6 designate tray order. Four of the six end in a manual refresh.",
  ],
  [
    "1. Upload New Sticker",
    refresh(
      "Step 1, upload new sticker",
      "It doesn’t refresh when a new sticker is submitted, and the only way to find the new sticker is to scroll, or to copy its ID and paste it into the browser’s find."
    ),
  ],
  [
    "2. Add Tap State Variants",
    refresh(
      "Step 2, add tap state variants",
      "It doesn’t refresh when a new tap state is submitted: a manual refresh shows the change, and jumps back to the same spot."
    ),
  ],
  [
    "3. Add Sticker Labels",
    refresh(
      "Step 3, add sticker labels",
      "Labels and tap state orders go in one at a time, the page refreshing and jumping back after each."
    ),
  ],
  [
    "4. Assign Gatekeeper",
    refresh(
      "Step 4, assign gatekeeper",
      "It doesn’t refresh after a GK is submitted: several can be submitted, but none shows without a manual refresh."
    ),
  ],
  [
    "5. Assign Sticker Collection",
    refresh(
      "Step 5, assign sticker collection",
      "Adding a sticker to a collection is quick, but a sticker in no collection never shows in the tray, even activated and under the right GK and order."
    ),
  ],
  [
    "6. Designate Tray Order",
    refresh(
      "Step 6, designate tray order",
      "It doesn’t refresh after a name and order index are submitted: a manual refresh, then a search for the sticker in its new place."
    ),
  ],
  [
    "Sticker Tool Improvements",
    "Cover: FB Stories, Sticker Tool Improvements, beside phones showing stickers on stories.",
  ],
  [
    "Objective",
    "Revitalize FB Sticker Tool. Objective: to be able to upload, organize, store and view a library of evergreen, weekday, seasonal, and holiday stickers targeted towards country-specific locale and culture. Two phones show stickers on stories.",
  ],
  [
    "Interface Challenges",
    "Five interface challenges. 1 Unresponsive layout: fixed tool structure skews forms and can prohibit efficient interaction. 2 Manual indexing: lack of automatic tray ordering can slow the upload process. 3 Search dysfunction: lack of filter classification hinders users finding stickers without an ID. 4 Time-consuming UI: page refreshes and multiple form input incapacity causes upload delays. 5 Disorderly storage: lack of archive abandons stickers once they become inactive.",
  ],
  [
    "Unresponsive Layout",
    "Unresponsive layout: when the browser window is downsized, things get snug in the sticker tool, which can cause lag and slow the upload down. Beside it, the old tool in a narrow window.",
  ],
  [
    "Manual Indexing",
    "Manual indexing: changing the order of one asset in the camera tray means changing the order of every other asset in the batch. Beside it, the old tool’s list.",
  ],
  [
    "Search Dysfunction",
    "Search dysfunction: searching for a specific asset is very difficult without its effect name or ID, and the tool’s filters give little relief. Beside it, the old tool’s filters.",
  ],
  [
    "Time-Consuming UI",
    "Time-consuming UI: most fields do not take several inputs at a time and need a manual refresh to verify any change. Beside it, the old tool’s upload form.",
  ],
  [
    "Disorderly Storage",
    "Disorderly storage: with no archive, inactive assets sit where they sat when active, cluttering the tool and holding tray slots. Beside it, the old tool’s list.",
  ],
  [
    "Takeaways",
    "Takeaways. Overall: the sticker tool serves its purpose and stands as an infrastructure for assets, but not well enough to support both the upload and reservoir of a long-term, high-inventory undertaking. Build: the best way to approach a solution is from a wide perspective with the intention of implementing an intuitive user interface.",
  ],
  [
    "Improvement Opportunities",
    "Five improvement opportunities. WYSIWYG: what you see is what you get, for easy upload verification. Expandable asset list: a minimal list that expands into a detailed view. Drag + drop: to change the order in which sticker assets are placed. View-as: WYSIWYG filtered for a country, locale, region, or date. Archive page: to store and quickly republish inactive assets.",
  ],
  [
    "WYSIWYG",
    "WYSIWYG: internal users see the changes they have made exactly as they would look in the tray on the front end. A wireframe of the tray beside the asset list.",
  ],
  [
    "Expandable Asset List",
    "Expandable asset list: hovering an effect’s name gives a quick look at its ID, collection, type, and a details button, which opens an expanded view with tap states, GKs, and the last person to edit. A wireframe of a row expanded.",
  ],
  [
    "Drag + Drop",
    "Drag + drop: organize assets by camera tray in real time, working both ways with the WYSIWYG, the asset list, and the tap state orders in the expanded view. A wireframe of the tray and an expanded row.",
  ],
  [
    "View-As",
    "View-as: see sticker trays filtered by country, locale, and active dates, past, present, or future, to see what users elsewhere see. A wireframe with a tray of stickers for one city.",
  ],
  [
    "Archive Page",
    "Archive page: a list with a Quick Republish button, which opens the effect’s details at its GK field to confirm, and an archive filter by active dates, alphabetical order, and most recently archived. A wireframe of the archive.",
  ],
  ["Thank You", "The last slide: a drawing of a bag that says thank you."],
].map(([name, alt], i) => ({
  id: `slide-${i + 1}`,
  n: i + 1,
  name,
  alt,
  note: NOTES[i + 1],
}))

const two = (n: number) => String(n).padStart(2, "0")

function Slide({ n, name, alt, note, onOpen }: Slide & { onOpen: () => void }) {
  const file = `/work/stickers/deck/slide-${two(n)}`
  return (
    <li className="stka-item" aria-label={name}>
      {/* A press opens the slide large (`Lightbox`). Not a `<button>`: the
          row is grabbed and thrown by its slides, and it leaves a press
          on a button alone; a click that ends a drag never gets here. */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`Open slide ${n}, ${name}, large`}
        className="amor-tile stka-slide"
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return
          e.preventDefault()
          onOpen()
        }}
      >
        <img
          src={`${file}.webp`}
          srcSet={`${file}-1024.webp 1024w, ${file}.webp 2048w`}
          sizes="356px"
          width={2048}
          height={1152}
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>
      {/* A slide is small, so its number and name go under it, not over
          its corner as on /work/amo's board. */}
      <span aria-hidden className="stka-name">
        {two(n)} / {two(SLIDES.length)}&ensp;{name}
      </span>
      {note && (
        <p className="stka-note" data-kind={note.kind}>
          <b>{note.title}</b>
          {note.text}
        </p>
      )}
    </li>
  )
}

/**
 * A slide, large: a light lightbox over the page (Leo, 2026-12-02: "i
 * should be able to click overview scroll items and see them big at 100
 * like a lite lightbox"). The slide at the size the deck was made for,
 * 1280 by 720, or as much of that as the window has, over its number and
 * name and its note; the arrows, on the page or the keyboard, go to the
 * slide before and after, round the deck; Escape, the cross, or a press
 * outside closes it. It is the site's dialog (Base UI's), so the keyboard
 * stays in it and goes back to the slide it came from.
 */
function Lightbox({
  at,
  go,
}: {
  /** The slide showing, from 1, or none. */
  at: number | null
  go: (n: number | null) => void
}) {
  // (The last slide shown stays drawn while the box leaves.)
  const [kept, setKept] = useState(at)
  if (at !== null && at !== kept) setKept(at)
  const slide = SLIDES.at((kept ?? 1) - 1)
  if (!slide) return null
  const step = (by: number) =>
    go(((slide.n - 1 + by + SLIDES.length) % SLIDES.length) + 1)
  return (
    <Dialog.Root open={at !== null} onOpenChange={(open) => !open && go(null)}>
      <Dialog.Portal>
        <Dialog.Backdrop className="stka-veil" />
        <Dialog.Popup
          className="stka-box"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") step(-1)
            if (e.key === "ArrowRight") step(1)
          }}
        >
          <img
            key={slide.n}
            src={`/work/stickers/deck/slide-${two(slide.n)}.webp`}
            width={2048}
            height={1152}
            alt={slide.alt}
            draggable={false}
          />
          <div className="stka-box-foot">
            <div className="min-w-0">
              <Dialog.Title className="stka-box-name">
                {two(slide.n)} / {two(SLIDES.length)}&ensp;{slide.name}
              </Dialog.Title>
              {slide.note && (
                <p className="stka-note" data-kind={slide.note.kind}>
                  <b>{slide.note.title}</b>
                  {slide.note.text}
                </p>
              )}
            </div>
            <div className="stka-box-keys">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => step(-1)}
              >
                <TbChevronLeft size={20} />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => step(1)}
              >
                <TbChevronRight size={20} />
              </button>
              <Dialog.Close aria-label="Close">
                <TbX size={20} />
              </Dialog.Close>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/**
 * The presentation, in one row as wide as the window, which behaves as the
 * other projects' strips do (`useDriftStrip`): it drifts sideways slowly,
 * takes a touch, a trackpad, or a drag and a throw, is endless both ways,
 * and holds still under the pointer. Its slides are small, 200px tall,
 * with 32px between them (Leo, 2026-12-02: "go back to hscroll overview,
 * but keep slides small, larger gap btwn"): for an hour that day they were
 * a grid as wide as the window, which is where the size comes from, and
 * before that a row of slides 450px tall, 12px apart. A press on one opens
 * it large (`Lightbox`).
 */
export function AuditStrip() {
  const { strip, items } = useDriftStrip(SLIDES)
  const [open, setOpen] = useState<number | null>(null)
  return (
    <figure className="mb-12 flex flex-col gap-3">
      <ul
        ref={strip}
        aria-label="The team’s research"
        tabIndex={0}
        className="amor-strip bleed scrollbar-hide flex cursor-grab gap-8 overflow-x-auto data-[dragging]:cursor-grabbing data-[dragging]:select-none"
      >
        {items.map((slide) => (
          <Slide key={slide.id} {...slide} onOpen={() => setOpen(slide.n)} />
        ))}
      </ul>
      <figcaption className="text-xs text-muted-foreground">
        The Story Creation team’s UX research, as I received it: the old tool’s
        audit, and what to build in its place
      </figcaption>
      <Lightbox at={open} go={setOpen} />
    </figure>
  )
}
