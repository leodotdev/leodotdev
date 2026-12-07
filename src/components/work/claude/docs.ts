import { gather } from "@/components/work/claude/parts"

// The topics of the Claude.com design system docs at /work/claude, in order.
// They are grouped the way the system's Figma file is, by its four pages:
// Atoms (color, type, grid, icons), Molecules (buttons, links, inputs, menus),
// Organisms (the sections built from them) and Templates (whole pages). Each
// group of topics is one page (a tab), and every topic is built in HTML and
// CSS (src/components/work/claude/pages).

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

// The five palettes claude.com ships: its main, accent and neutral themes,
// and the two they switch to in dark mode.
export const THEMES = [
  { id: "white", name: "White" },
  { id: "ivory", name: "Ivory" },
  { id: "neutral-1", name: "Neutral 1" },
  { id: "dark-2", name: "Dark 2" },
  { id: "dark-3", name: "Dark 3" },
] as const

export type ThemeId = (typeof THEMES)[number]["id"]

const live = (
  group: string,
  slug: string,
  title: string,
  summary: string
): Doc => ({ slug, title, group, summary })

// The templates after Home (pages/templates/<slug>.tsx): a chapter's slug,
// its title, and its line.
const TEMPLATES = [
  [
    "claude-code",
    "Claude Code",
    "The Claude Code product page, on desktop and mobile.",
  ],
  [
    "customer-story",
    "Customer Story",
    "One customer’s story, on desktop and mobile.",
  ],
  [
    "customer-story-index",
    "Customer Story Index",
    "Every customer story, as a grid or a list.",
  ],
  [
    "contact-sales",
    "Contact Sales",
    "The contact forms, for sales and for the Education team.",
  ],
  [
    "pricing",
    "Pricing",
    "Plans and prices: individual, Team & Enterprise, and API.",
  ],
  ["api", "API", "The API’s page, on desktop and mobile."],
  // A page per plan and a page per solution (pages/templates/plans-*.tsx,
  // solutions-*.tsx), each a part of its chapter.
  ["plans-max", "Max", "The Max plan’s page."],
  ["plans-team", "Team", "The Team plan’s page."],
  ["plans-enterprise", "Enterprise", "The Enterprise plan’s page."],
  ["solutions-ai-agents", "AI Agents", "The page for AI agents."],
  ["solutions-coding", "Coding", "The page for coding."],
  [
    "solutions-customer-support",
    "Customer Support",
    "The page for customer support.",
  ],
  ["solutions-education", "Education", "The page for education."],
  [
    "solutions-financial-services",
    "Financial Services",
    "The page for financial services.",
  ],
  ["solutions-government", "Government", "The page for government."],
] as Array<[slug: string, title: string, summary: string]>

// Every topic, in the file's order. A tab's chapters are these gathered
// into a few (`DOCS`, below).
const TOPICS: Array<Doc> = [
  live(
    "Atoms",
    "color",
    "Color",
    "A warm neutral ramp, six secondary colors, Clay, and five themes."
  ),
  live(
    "Atoms",
    "typography",
    "Typography",
    "Sans, serif, and mono, and the styles the site is set in."
  ),
  live(
    "Atoms",
    "layout",
    "Layout",
    "The grid, spacing units, radii, and shadow."
  ),
  live(
    "Atoms",
    "iconography",
    "Iconography",
    "Illustrations and pictograms, in three sizes and on every theme."
  ),

  live(
    "Molecules",
    "buttons",
    "Buttons & Links",
    "The buttons, and the links that go with them."
  ),
  live(
    "Molecules",
    "forms",
    "Forms",
    "Text input, checkbox, radio, and switch."
  ),
  live(
    "Molecules",
    "menu",
    "Menus",
    "One menu working three ways: navigation, prompt suggestions, and lists."
  ),
  live(
    "Molecules",
    "tooltip",
    "Tooltip",
    "A short explanation for a term in running text."
  ),

  live(
    "Organisms",
    "navigation",
    "Navigation",
    "The site header, with its menus and breadcrumb bar."
  ),
  live("Organisms", "headers", "Headers", "The header that opens a section."),
  live("Organisms", "footer", "Footer", "The footer that ends a page."),
  live("Organisms", "heroes", "Page Heroes", "Three page-hero layouts."),
  live(
    "Organisms",
    "features",
    "Feature Highlight",
    "An icon, a title, and a paragraph, in columns or across the page."
  ),
  live(
    "Organisms",
    "cards",
    "Cards & Prompts",
    "Link and video cards, the prompt box, and clipboard copy."
  ),
  live(
    "Organisms",
    "artifacts",
    "Artifacts & Marginalia",
    "The artifact viewer, and the cards that sit beside long pages."
  ),
  live(
    "Organisms",
    "tabs",
    "Tabs",
    "A segmented control whose extra tabs fold into a menu."
  ),
  live("Organisms", "select", "Select", "A field that opens a list."),
  live("Organisms", "accordion", "Accordion", "Rows that open and close."),
  live(
    "Organisms",
    "carousel",
    "Carousel",
    "A deck of cards over its arrows and bullets."
  ),
  live(
    "Organisms",
    "proof",
    "Proof",
    "Quotes, proof cards, testimonials, and customer-story details."
  ),
  live(
    "Organisms",
    "media",
    "Logo Wall & Video",
    "The logo wall, the video lightbox, and the video reel."
  ),

  // The templates, a chapter each: Home, built from the organisms, then
  // the rest.
  live("Templates", "home", "Home", "The home page, built from the organisms."),
  ...TEMPLATES.map(([slug, title, summary]) =>
    live("Templates", slug, title, summary)
  ),
]

// The chapters: where a tab had many, its topics are gathered into a few,
// each showing its parts one at a time (Leo, 2026-12-07; `Parts`). The
// chapters' names and lines are a draft he has not read.
const also = (slug: string, ...older: Array<string>) => {
  const topic = TOPICS.find((t) => t.slug === slug)
  if (topic) topic.also = older
}
also("plans-max", "plans")

export const DOCS: Array<Doc> = gather(TOPICS, [
  {
    title: "Navigation & Footer",
    summary: "The site header, and the footer that ends every page.",
    parts: ["navigation", "footer"],
  },
  {
    title: "Heroes & Headers",
    summary: "What opens a page, and what opens each of its sections.",
    parts: ["heroes", "headers", "features"],
  },
  {
    title: "Cards & Prompts",
    summary: "Cards, prompts, the artifact viewer, and the cards in a margin.",
    parts: ["cards", "artifacts", "carousel"],
    names: { cards: "Cards" },
  },
  {
    title: "Tabs, Select & Accordion",
    summary: "Controls that show one thing at a time.",
    parts: ["tabs", "select", "accordion"],
  },
  {
    title: "Proof & Media",
    summary: "Customers’ words and logos, and video.",
    parts: ["proof", "media"],
  },
  {
    title: "Products",
    summary: "The Claude Code and API pages.",
    parts: ["claude-code", "api"],
  },
  {
    title: "Customers",
    summary: "One customer’s story, and the index of them all.",
    parts: ["customer-story", "customer-story-index"],
    names: { "customer-story": "Story", "customer-story-index": "Index" },
  },
  {
    title: "Pricing & Plans",
    summary: "Prices, a page per plan, and the contact forms.",
    parts: [
      "pricing",
      "plans-max",
      "plans-team",
      "plans-enterprise",
      "contact-sales",
    ],
  },
  {
    title: "Solutions",
    summary:
      "A page per solution: AI Agents, Coding, Customer Support, Education, Financial Services, and Government.",
    parts: [
      "solutions-ai-agents",
      "solutions-coding",
      "solutions-customer-support",
      "solutions-education",
      "solutions-financial-services",
      "solutions-government",
    ],
  },
])

/** The docs' tabs after Overview: one page per group. */
export const GROUPS = [...new Set(DOCS.map((d) => d.group))].map((name) => ({
  name,
  slug: name.toLowerCase(),
  docs: DOCS.filter((d) => d.group === name),
}))

export const findGroup = (groupSlug: string) =>
  GROUPS.find((g) => g.slug === groupSlug)
