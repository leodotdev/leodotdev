import { useState } from "react"
import { cn } from "@/lib/utils"
import { Lightbox } from "@/components/work/stickers/lightbox"
import { columns } from "@/components/stage/clips"
import { useRaise } from "@/components/stage/raise"
import type { Shot } from "@/components/work/stickers/lightbox"
import { useDriftStrip, usePicture } from "@/components/work/claude/media"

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

type Slide = { id: string; n: number; name: string; alt: string }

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
].map(([name, alt], i) => ({ id: `slide-${i + 1}`, n: i + 1, name, alt }))

const two = (n: number) => String(n).padStart(2, "0")

// Each slide's own color, the average of its picture, which its tile wears
// until the picture is there (as the other projects' clips do: `tone` in
// src/components/work/claude/media.tsx). A new export of the deck needs
// these worked out again.
const TONES =
  "dbd8d7 f6f6f6 f3f5f6 f1f3f4 f2f4f5 f1f3f4 eff1f5 f2f4f5 dbd7d6 bfbbba f6f6f6 f8f8f9 f7f7f8 f8f8f9 f8f8f9 f7f7f8 f3f1ee f1f1f1 f9f9f9 f8f8f8 f7f7f7 f4f4f4 f7f7f7 f5f5f5".split(
    " "
  )

const fileOf = (n: number) => `/work/stickers/deck/slide-${two(n)}`
/** The picture a slide's tile is drawn from at its size in the strip. */
const small = (n: number) => `${fileOf(n)}-1024.webp`
/** How many slides are in sight when the page opens, and a few to spare. */
const FIRST = 6

/**
 * Fetches the slides the page opens with, off the page: called when the
 * pointer comes onto the project's row, so they are in the browser's cache
 * by the time the page has landed and asks for them.
 */
export function warmSlides() {
  for (let n = 1; n <= FIRST; n++) new Image().src = small(n)
}

function Slide({
  n,
  name,
  alt,
  big,
  onOpen,
}: Slide & {
  /** On the Stage, where a slide is as large as the other projects' clips,
   *  and one of a column of the row's masonry, not an item of the list. */
  big: boolean
  onOpen: () => void
}) {
  const Item = big ? "div" : "li"
  const file = fileOf(n)
  // The picture has no address until the page has landed: on a page
  // arriving in a wave (the project's row, pressed) the wave's picture of
  // the page waited for every slide in sight, and the wave stood still for
  // a second and more before it set off (Leo, 2026-12-03: "freezes mid
  // effect, snap loads the page after a sec"). The tile is its slide's
  // color meanwhile, and the slide fades in over it.
  const { picture, landed, arrived } = usePicture(
    file,
    n <= FIRST ? small(n) : undefined
  )
  return (
    <Item className="stka-item" aria-label={name}>
      {/* A slide is small, so its number and name go over it, on a line
          of their own (Leo, 2026-12-02: "overview slide captions should be
          on top"; they were under it for a few hours), not over its corner
          as on /work/amo's board. */}
      <span aria-hidden className="stka-name">
        {two(n)} / {two(SLIDES.length)}&ensp;{name}
      </span>
      {/* A press opens the slide large (`Lightbox`). Not a `<button>`: the
          row is grabbed and thrown by its slides, and it leaves a press
          on a button alone; a click that ends a drag never gets here. */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`Open slide ${n}, ${name}, large`}
        className="amor-tile stka-slide"
        style={{ backgroundColor: `#${TONES[n - 1]}` }}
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
          srcSet={landed ? `${small(n)} 1024w, ${file}.webp 2048w` : undefined}
          data-arrived={arrived || undefined}
          sizes={big ? "683px" : "356px"}
          width={2048}
          height={1152}
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>
    </Item>
  )
}

// The slides as the lightbox takes them (lightbox.tsx).
const SHOTS: Array<Shot> = SLIDES.map((slide) => ({
  src: `/work/stickers/deck/slide-${two(slide.n)}.webp`,
  width: 2048,
  height: 1152,
  alt: slide.alt,
  label: `${two(slide.n)} / ${two(SLIDES.length)}\u2002${slide.name}`,
}))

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
export function AuditStrip({
  bare = false,
}: {
  /**
   * In a box of its own (the Stage): the row alone, reaching that box's
   * edges and not the window's, with no line under it (the Stage's own
   * caption says whose the slides are).
   */
  bare?: boolean
}) {
  const { strip, items } = useDriftStrip(SLIDES)
  const [open, setOpen] = useState<number | null>(null)
  // On the Stage a press brings a slide up large over its row and another
  // puts it back, as the design systems' clips are: no lightbox there.
  // (The hook does nothing outside the Stage's view.)
  useRaise(strip, ".stg-stk-row .stka-slide")
  // And there the row is a masonry, as theirs is (Leo, 2026-12-11:
  // "overview hscroll should become bento/masonry hscroll, should be same
  // way we display many 'items'"): a slide alone, then two stacked.
  const cols = bare ? columns(items.map(() => 16 / 9)) : null
  return (
    // (96px under it, before the overview's list of contents: the same on
    // every project. Leo, 2026-12-03: "bump up the gap above all overview
    // ToCs, and make them all the same across projects that have them".)
    <figure className={bare ? "m-0" : "mb-24 flex flex-col gap-3"}>
      <ul
        ref={strip}
        aria-label="The team’s research"
        tabIndex={0}
        className={cn(
          bare ? "stg-stk-row stg-mason" : "bleed",
          "amor-strip scrollbar-hide flex cursor-grab gap-8 overflow-x-auto data-[dragging]:cursor-grabbing data-[dragging]:select-none"
        )}
      >
        {cols
          ? cols.map((col) => (
              <li
                key={col[0]}
                className="stg-mason-col"
                style={{ "--n": col.length } as React.CSSProperties}
              >
                {col.map((i) => (
                  <Slide
                    key={items[i].id}
                    {...items[i]}
                    big
                    onOpen={() => {}}
                  />
                ))}
              </li>
            ))
          : items.map((slide) => (
              <Slide
                key={slide.id}
                {...slide}
                big={false}
                onOpen={() => setOpen(slide.n)}
              />
            ))}
      </ul>
      {!bare && (
        <figcaption className="text-xs text-muted-foreground">
          The Story Creation team’s UX research, as I received it: the old
          tool’s audit, and what to build in its place
        </figcaption>
      )}
      {!bare && (
        <Lightbox
          shots={SHOTS}
          at={open === null ? null : open - 1}
          go={(index) => setOpen(index === null ? null : index + 1)}
        />
      )}
    </figure>
  )
}
