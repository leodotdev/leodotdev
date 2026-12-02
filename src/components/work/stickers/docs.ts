// /work/stickers' tabs after the overview: the last round of the Figma file
// (Sticker Tool, "sticker-tool--rd-3"), a tab to each group of its frames
// (they were the chapters of one Design tab until 2026-12-02), named
// as its frames' headings name them ("Preview Open", "Details Open", "Bulk
// Edit", "Upload"), after the two rounds before it as frames exported from
// the file. The overview lists them under the audit's strip (audit.tsx); a
// chapter's figure is in figures.tsx.

export type StickerDoc = { slug: string; title: string; summary: string }

export const DESIGN: Array<StickerDoc> = [
  // First after the overview (Leo, 2026-12-02: "earlier rounds should be
  // after overview tab and renamed explorations"; it was the last tab).
  {
    slug: "explorations",
    title: "Explorations",
    summary: "The two rounds of exploration before the last.",
  },
  {
    slug: "catalog",
    title: "Catalog",
    summary:
      "From filters that found little, to one list that is searched and opens to its assets.",
  },
  {
    slug: "preview",
    title: "Tray Preview",
    summary:
      "From reordering every sticker by hand, to dragging one in the tray as the camera shows it.",
  },
  {
    slug: "details",
    title: "Details",
    summary:
      "From a refresh after every gatekeeper, to one sticker’s panel, changed in place.",
  },
  {
    slug: "bulk",
    title: "Bulk Edit",
    summary:
      "From one field at a time, to one change made to every sticker selected.",
  },
  {
    slug: "upload",
    title: "Upload",
    summary:
      "From one sticker and a refresh, to several at once, named and grouped.",
  },
]

/** A tool tab's two chapters, for the bar: what was, and what is. */
export const PARTS = [
  { slug: "before", title: "Before" },
  { slug: "after", title: "After" },
]
