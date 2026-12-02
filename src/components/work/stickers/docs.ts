// /work/stickers' Design tab: the last round of the Figma file (Sticker
// Tool, "sticker-tool--rd-3"), a chapter to each group of its frames, named
// as its frames' headings name them ("Preview Open", "Details Open", "Bulk
// Edit", "Upload"), then the two rounds before it as frames exported from
// the file. The overview lists them under the audit's strip (audit.tsx); a
// chapter's figure is in figures.tsx.

export type StickerDoc = { slug: string; title: string; summary: string }

export const DESIGN: Array<StickerDoc> = [
  {
    slug: "catalog",
    title: "Catalog",
    summary: "Every sticker in one list, each row opening to its assets.",
  },
  {
    slug: "preview",
    title: "Tray Preview",
    summary: "The tray as the camera shows it, beside the list.",
  },
  {
    slug: "details",
    title: "Details",
    summary: "One sticker: its assets, gatekeepers, collections, and activity.",
  },
  {
    slug: "bulk",
    title: "Bulk Edit",
    summary: "One change, made to every sticker selected.",
  },
  {
    slug: "upload",
    title: "Upload",
    summary: "From an empty dialog to several stickers, named and grouped.",
  },
  {
    slug: "rounds",
    title: "Earlier Rounds",
    summary: "The two rounds of exploration before the last.",
  },
]
