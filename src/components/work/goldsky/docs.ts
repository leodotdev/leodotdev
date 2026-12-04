// /work/goldsky's tabs after the overview: a tab per state of the
// explorer, the file's two views and the partial results his wireframes add
// between them (Leo, 2026-12-04, of the chapter bar under a Views tab:
// "remove this and make them tabs"; they were that tab's chapters for a
// day). Leo's research is on the overview (research.tsx); it was a tab of
// its own until the same day.

export type GsDoc = { slug: string; title: string; summary: string }

export const TABS: Array<GsDoc> = [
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
