// /work/internal's tabs after the overview, and their chapters. The Views
// tab has a chapter per view of the Figma file's page "Views, New Colors"
// (file `l0b1jiy6Zsn22OD4mPFp0t`, "Internal.io Q3 2021"), named as its
// frames are ("Admin", "Dash", "Leads", "View", "Profile", "Documents",
// "New") or, where a frame's name says little, for what it shows; the
// System tab has what the views are made of (its pages "Colors" and
// "Components and Styles"); Explorations has the three frames the file
// sets beside the views as alternatives. A chapter's figure is in
// figures.tsx.

// The tabs run Explorations, System, Views (Leo, 2026-12-03: "system should
// come before view", then "explorations should come before system"): what
// was tried, what it is made of, then the views themselves.

export type IntDoc = { slug: string; title: string; summary: string }

export const VIEWS: Array<IntDoc> = [
  {
    slug: "apps",
    title: "My Apps",
    summary: "Where a team’s apps live: each one an emoji on a tile.",
  },
  {
    slug: "home",
    title: "Home",
    summary: "An app’s first page: what is open, and what needs a look.",
  },
  {
    slug: "leads",
    title: "Leads",
    summary:
      "A table of records, with the selected one’s summary kept beside it.",
  },
  {
    slug: "board",
    title: "Board",
    summary: "The same records as cards, a column to each status.",
  },
  {
    slug: "profile",
    title: "Profile",
    summary: "One record’s own page, with the actions that can be taken on it.",
  },
  {
    slug: "documents",
    title: "Documents",
    summary: "A record’s files, each to view or download.",
  },
  {
    slug: "new-lead",
    title: "New Lead",
    summary: "The form for a new record, in a dialog over the list.",
  },
]

export const SYSTEM: Array<IntDoc> = [
  {
    slug: "colors",
    title: "Colors",
    summary:
      "Five ramps of twelve steps for each theme. Step 1 is the page, 2 a panel, 3 a field or a tag, 5 a selection, 6 a line, 9 the accent, and 12 the text.",
  },
  {
    slug: "type",
    title: "Type",
    summary:
      "Two sizes, each in two weights: Regular for everything, and Large for a title.",
  },
  {
    // (Not "Button", as the file names the component: Leo, 2026-12-03,
    // "call this something else, like Interactive Element".)
    slug: "element",
    title: "Interactive Element",
    summary:
      "The one component every view is made of. A nav item, a table cell, a tag, a tab, and a field are all its variants, twenty-one in the file.",
  },
  {
    // (Leo, 2026-12-03: "system should mention i'm using open source
    // twemoji".)
    slug: "emoji",
    title: "Emoji",
    summary:
      "Open source Twemoji, used as each app’s and each page’s icon in place of a drawn one.",
  },
]

export const TABS: Array<IntDoc & { chapters?: Array<IntDoc> }> = [
  {
    slug: "explorations",
    title: "Explorations",
    summary: "Three alternatives the file keeps beside the views.",
  },
  {
    slug: "system",
    title: "System",
    summary:
      "What the views are made of: colors, type, and one interactive element.",
    chapters: SYSTEM,
  },
  {
    slug: "views",
    title: "Views",
    summary: "Every view of the app as a working copy, in dark and in light.",
    chapters: VIEWS,
  },
]
