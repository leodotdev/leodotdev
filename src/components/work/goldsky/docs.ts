// /work/goldsky's tabs after the overview, and their chapters. Research is
// Leo's board of wireframes and notes (a PDF of his FigJam, which he sent
// with the file); Views has a chapter per state of the explorer, the file's
// two views and the partial results his wireframes add between them.

export type GsDoc = { slug: string; title: string; summary: string }

export const VIEWS: Array<GsDoc> = [
  {
    slug: "explore",
    title: "Explore",
    summary:
      "The page opens with the field focused and the dropdown open: recent and suggested addresses over a few of the network’s numbers.",
  },
  {
    slug: "partial",
    title: "Partial Results",
    summary:
      "As an address or a name is typed, what matches comes up with the match highlighted, and a clear match shows its numbers already.",
  },
  {
    slug: "address",
    title: "Address",
    summary:
      "An address’s own page: who it is, what it is worth, its metrics, and its tokens and transactions.",
  },
]

export const TABS: Array<GsDoc & { chapters?: Array<GsDoc> }> = [
  {
    slug: "research",
    title: "Research",
    summary: "The wireframes and notes the design started from.",
  },
  {
    slug: "views",
    title: "Views",
    summary:
      "The explorer’s states, each a working copy, in light and in dark.",
    chapters: VIEWS,
  },
]
