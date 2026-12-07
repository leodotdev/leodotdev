import { gather } from "@/components/work/claude/parts"

// The topics of the Anthropic.com design system docs at /work/anthropic, in
// order. They are grouped and ordered as /work/claude's are (Leo,
// 2026-11-20): Atoms, the system's base (color, type, grids and spacing,
// effects, and the smallest pieces), then Molecules (buttons, fields, menus,
// and the pieces of a post), Organisms, and whole pages built from them. The
// Figma file (dZm6io2r5P76ME9UMu5ddo) puts its color, type, grids and
// effects on Foundations pages of their own, and its buttons and fields
// among its atoms; the docs do not. Each group is one page (a tab), and
// every topic is built live in HTML and CSS: the pages are in
// src/components/work/anthropic/pages, each area's styles in src/anthropic.

export type Doc = {
  slug: string
  title: string
  group: string
  summary: string
  /** Older addresses that lead here. */
  also?: Array<string>
  /** The topics a chapter gathers, shown one at a time (`Parts`). */
  parts?: Array<Doc>
}

/** The system's five themes, the file's "Themes" collection. */
export const THEMES = [
  { id: "ivory", name: "Ivory" },
  { id: "ivory-medium", name: "Ivory Medium" },
  { id: "white", name: "White" },
  { id: "slate", name: "Slate" },
  { id: "image", name: "Image (High Contrast)" },
] as const

export type ThemeId = (typeof THEMES)[number]["id"]

const doc = (
  group: string,
  slug: string,
  title: string,
  summary: string
): Doc => ({ slug, title, group, summary })

// Every topic, in order. A tab's chapters are these gathered into a few
// (`DOCS`, below).
const TOPICS: Array<Doc> = [
  doc(
    "Atoms",
    "color",
    "Color",
    "Grays, sixteen secondary colors, and five themes built on them."
  ),
  doc(
    "Atoms",
    "typography",
    "Typography",
    "Sans and serif at every size, with drop caps and small caps for long reads."
  ),
  doc(
    "Atoms",
    "grids",
    "Grids & Spacing",
    "Five breakpoints, a twelve-column grid, and one scale of space."
  ),
  doc(
    "Atoms",
    "effects",
    "Effects",
    "A shadow, hover and focus rings, and twelve radii."
  ),
  doc(
    "Atoms",
    "captions",
    "Caption & Footnote",
    "Small print under media and at a page's foot, in four types."
  ),
  doc(
    "Atoms",
    "rich-text",
    "Rich Text: Headline",
    "Headlines in six sizes, from H1 to a caption heading."
  ),
  doc("Atoms", "media", "Media", "Images and video in seven aspect ratios."),
  doc(
    "Atoms",
    "powered-by-claude",
    "Powered by Claude",
    "The mark for what Claude made."
  ),

  doc(
    "Molecules",
    "buttons",
    "Buttons",
    "The site’s one button, a play button, and a tiny more button."
  ),
  doc(
    "Molecules",
    "button-group",
    "Button Group",
    "Buttons set together, side by side or stacked."
  ),
  doc(
    "Molecules",
    "selection",
    "Radio & Checkbox",
    "Selection controls, in every state."
  ),
  doc(
    "Molecules",
    "inputs",
    "Text Input & Select",
    "A text field in every state, and a select."
  ),
  doc("Molecules", "slider", "Slider", "One value, or a range between two."),
  doc(
    "Molecules",
    "menu",
    "Menu",
    "Items in labeled groups, at a desktop or a mobile size."
  ),
  doc(
    "Molecules",
    "menu-button",
    "Menu Button, Topics & Date",
    "A post's topic and date, after a tiny more button that opens a menu."
  ),
  doc("Molecules", "tabs", "Tabs", "A row of views, one showing."),
  // No line of its own (Leo, 2026-12-02: "remove: Pages of a long list.").
  doc(
    "Molecules",
    "pagination",
    "Pagination",
    "Two arrows either side of a count."
  ),
  doc(
    "Molecules",
    "audio-player",
    "Audio Player",
    "Listening to a post, with its controls."
  ),
  doc(
    "Molecules",
    "video",
    "Video",
    "A video's frame, and the cover that plays it."
  ),
  doc(
    "Molecules",
    "analysis-metadata",
    "Analysis Metadata",
    "Who wrote a piece, when, and about what."
  ),
  // No line of its own (Leo, 2026-12-02).
  doc(
    "Molecules",
    "article-subnav",
    "Article Subnav",
    "A piece's table of contents, held under the header."
  ),

  doc(
    "Organisms",
    "navigation",
    "Header Navigation & Main Menu",
    "The site's header, its menus, and the menu opened wide."
  ),
  doc(
    "Organisms",
    "footer",
    "Footer & Prefooter",
    "Two calls over the site's directory."
  ),
  doc(
    "Organisms",
    "hero-carousel",
    "Hero Carousel",
    "Posts at the top of a page, one at a time."
  ),
  doc(
    "Organisms",
    "article",
    "Article Hero & Table of Contents",
    "The top of a long piece, News or Team, its contents and metadata beside it."
  ),
  doc("Organisms", "stats", "Stats", "Figures that make a point."),
  doc(
    "Organisms",
    "cards",
    "Asset, Tout & Case Study Cards",
    "Cards for posts, downloads, customers, and an index's grid."
  ),
  doc(
    "Organisms",
    "lists",
    "List Item, News Item & Related List",
    "Rows of posts and links."
  ),
  doc(
    "Organisms",
    "latest-updates",
    "Latest Updates",
    "The newest posts, and Load More for the next."
  ),
  doc(
    "Organisms",
    "article-typography",
    "Article Typography",
    "A long piece's text: quotes, citations, footnotes, and drop caps."
  ),
  doc(
    "Organisms",
    "code-block",
    "Code Block & Claude Terminal",
    "Code to read, and Claude at work in a terminal."
  ),
  doc(
    "Organisms",
    "claude-narrator",
    "Claude Narrator",
    "A voice picker over an audio player."
  ),
  doc(
    "Organisms",
    "tooltip",
    "Tooltip",
    "Notes, citations, and related reading, opened from the text."
  ),
  doc(
    "Organisms",
    "table",
    "Table & Table Card",
    "An index of posts to filter, sort, and open, and a card that holds a small table."
  ),
  doc(
    "Organisms",
    "form",
    "Form",
    "Fields, choices, and a button to send, in a piece or beside it."
  ),
  doc(
    "Organisms",
    "accordion",
    "Accordion",
    "Rows that open and close, under two hovers."
  ),
  doc(
    "Organisms",
    "fly-out",
    "Fly-out",
    "A case study in a panel that slides in from the side."
  ),
  doc(
    "Organisms",
    "quotes",
    "Quote Card & Quote Carousel",
    "What people say, one at a time or in a row."
  ),
  doc(
    "Organisms",
    "media-carousel",
    "Media Carousel & Video Playlist",
    "Pictures and videos under tabs, and a playlist beside its video."
  ),

  doc(
    "Templates",
    "about",
    "About",
    "The company's mission, team, values, and governance."
  ),
  doc(
    "Templates",
    "careers",
    "Careers",
    "Joining the company: its support, hiring, and questions."
  ),
  doc("Templates", "news", "News", "Every post, with the newest at the top."),
  doc(
    "Templates",
    "model",
    "Model",
    "A model's page: what it does, what it costs, and how it scores."
  ),
  doc(
    "Templates",
    "threat-intelligence",
    "Threat Intelligence",
    "A research team's page, with its reports."
  ),
  doc(
    "Templates",
    "economic-futures",
    "Economic Futures",
    "A research program's page, with its findings."
  ),
]

/** The docs' tabs after Overview: one page per group. */
// The chapters: a tab's topics gathered into a few, each showing its parts
// one at a time (Leo, 2026-12-07; `Parts` in ../claude/parts.tsx). The
// chapters' names and lines are a draft he has not read. Templates, whose
// six fit the row, stay a chapter each.
export const DOCS: Array<Doc> = gather(TOPICS, [
  {
    title: "Typography",
    summary: "The type styles, and the captions and headlines set in them.",
    parts: ["typography", "captions", "rich-text"],
    names: { typography: "Type Styles" },
  },
  {
    title: "Layout",
    summary: "Grids, breakpoints, and spacing, then shadows, rings, and radii.",
    parts: ["grids", "effects"],
  },
  {
    title: "Media & Marks",
    summary: "Images and video, and the Powered by Claude mark.",
    parts: ["media", "powered-by-claude"],
  },
  {
    title: "Buttons",
    summary: "The buttons, alone and in a group.",
    parts: ["buttons", "button-group"],
    names: { buttons: "Button" },
  },
  {
    title: "Forms",
    summary: "Radio, checkbox, text input, select, and slider.",
    parts: ["selection", "inputs", "slider"],
  },
  {
    title: "Menus & Tabs",
    summary: "Menus, the buttons that open them, tabs, and pagination.",
    parts: ["menu", "menu-button", "tabs", "pagination"],
  },
  {
    title: "Article Pieces",
    summary: "What a post is read with: audio, video, metadata, and its subnav.",
    parts: ["audio-player", "video", "analysis-metadata", "article-subnav"],
  },
  {
    title: "Header & Footer",
    summary: "What begins and ends every page.",
    parts: ["navigation", "footer"],
  },
  {
    title: "Heroes",
    summary: "What opens the home page, and what opens an article.",
    parts: ["hero-carousel", "article"],
  },
  {
    title: "Cards & Lists",
    summary: "Stats, cards, and the lists a page gathers posts in.",
    parts: ["stats", "cards", "lists", "latest-updates"],
  },
  {
    title: "Article",
    summary: "A long piece’s running text, code, narration, and tooltips.",
    parts: ["article-typography", "code-block", "claude-narrator", "tooltip"],
    names: { "article-typography": "Typography" },
  },
  {
    title: "Table, Form & Accordion",
    summary: "The research table, the form, the accordion, and the fly-out.",
    parts: ["table", "form", "accordion", "fly-out"],
  },
  {
    title: "Quotes & Media",
    summary: "Quotes, the media carousel, and the video playlist.",
    parts: ["quotes", "media-carousel"],
  },
])

export const GROUPS = [...new Set(DOCS.map((d) => d.group))].map((name) => ({
  name,
  slug: name.toLowerCase(),
  docs: DOCS.filter((d) => d.group === name),
}))

export const findGroup = (groupSlug: string) =>
  GROUPS.find((g) => g.slug === groupSlug)
