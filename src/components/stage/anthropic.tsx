import {
  molecule,
  organismArticle,
  organismContent,
  organismMedia,
  organismSite,
  template,
} from "@/components/stage/anthropic-live"
import { AnthropicBasics } from "@/components/stage/anthropic-basics"
import { AnthropicStrip } from "@/components/stage/clips"
import type { StageProject } from "@/components/stage/types"
import { THEMES } from "@/components/work/anthropic/docs"

// The Anthropic.com project as the Stage plays it (Leo, 2026-12-09: "do
// this entire redesign for the anthropic project also"), on Claude.com's
// plan (./claude.tsx): the studio's clips and stills as one large row,
// then the system a level at a time, each segment the docs' own parts,
// live, picked at the Stage's top left, and the pages built from it.
//
// The paragraphs are a draft he has not read, written from the tabs'
// introductions (src/components/work/tab-intro.tsx) and the docs' own
// lines. They say of his part only what he has said of it. Quality
// Assurance was his on Claude.com alone, so it is not claimed here.

export const ANTHROPIC: StageProject = {
  to: "/work/anthropic",
  accent: "anthropic",
  scope: "ads",
  themes: THEMES,
  segments: [
    {
      slug: "overview",
      title: "Anthropic.com",
      caption: "Clips & stills by Design Business Company",
      text: [
        "A redesign of Anthropic’s site, designed with Design Business Company in 2026. I was the third designer on the team, brought in to build and fine-tune the design system and to assemble its page templates.",
        "Like Claude.com’s, the system is atomic. It goes from color and type up through buttons and fields, whole sections of a page, and the pages themselves.",
      ],
      parts: [
        {
          slug: "clips",
          name: "Clips",
          view: AnthropicStrip,
          plain: true,
          time: 20000,
        },
      ],
    },
    {
      slug: "basics",
      title: "Atoms & Molecules",
      text: [
        "The foundations and the small components built on them: color, typography, and layout, then buttons, fields, menus, tabs, and pagination. The palette and the typefaces came from the client. Our part was to make a system of them.",
        "I helped build the type ramps and the spacing scales and applied them, and I contrast tested the colors we chose for each of the five themes. I laid each component out in flexbox and grid.",
      ],
      parts: [
        { slug: "basics", name: "Basics", view: AnthropicBasics, time: 24000 },
      ],
    },
    {
      slug: "post",
      title: "A Post’s Pieces",
      text: [
        "Much of the site is long reading, so the system has small parts made for it: a table of contents that stays under the header, who wrote a piece and when, a player to listen to a post, and the cover that plays a video.",
        "I worked out their colors across the five themes with the team, and accounted for device sizes and accessibility practice.",
      ],
      parts: [
        // (Leo, 2026-12-09: "subnav and metadata should be 1st".)
        {
          slug: "article-subnav",
          name: "Subnav",
          view: molecule("article-subnav"),
        },
        {
          slug: "analysis-metadata",
          name: "Metadata",
          view: molecule("analysis-metadata"),
        },
        {
          slug: "audio-player",
          name: "Audio Player",
          view: molecule("audio-player"),
        },
        { slug: "video", name: "Video", view: molecule("video") },
      ],
    },
    {
      slug: "site",
      title: "Header & Footer",
      text: [
        "What begins and ends every page: the header with its menus, the menu opened wide, and two calls over the site’s directory.",
        "I improved and standardized layouts like these across device sizes. The header changes its layout as the window narrows, down to the mark alone on a phone.",
      ],
      parts: [
        {
          slug: "navigation",
          name: "Header",
          view: organismSite("navigation"),
        },
        { slug: "footer", name: "Footer", view: organismSite("footer") },
      ],
    },
    {
      slug: "heroes",
      title: "Heroes",
      text: [
        "What opens the home page, posts one at a time, and what opens a long piece, with its contents and metadata beside it.",
      ],
      parts: [
        {
          slug: "hero-carousel",
          name: "Hero Carousel",
          view: organismSite("hero-carousel"),
        },
        {
          slug: "article",
          name: "Article Hero",
          view: organismArticle("article"),
        },
      ],
    },
    {
      slug: "cards",
      title: "Cards & Lists",
      text: [
        "Figures that make a point, cards for posts, downloads, and customers, and the lists a page gathers its posts in.",
        "Each is laid out on the page’s grid and holds up from a desktop down to a phone.",
      ],
      parts: [
        { slug: "stats", name: "Stats", view: organismArticle("stats") },
        { slug: "cards", name: "Cards", view: organismContent("cards") },
        { slug: "lists", name: "Lists", view: organismContent("lists") },
        {
          slug: "latest-updates",
          name: "Latest Updates",
          view: organismContent("latest-updates"),
        },
      ],
    },
    {
      slug: "article",
      title: "Article",
      text: [
        "A long piece’s running text, with its quotes, citations, footnotes, and drop caps, then code to read, Claude at work in a terminal, a narrator, and the notes that open from the text.",
        "The type ramps I helped build are what these pages are set in.",
      ],
      parts: [
        {
          slug: "article-typography",
          name: "Typography",
          view: organismArticle("article-typography"),
        },
        { slug: "code-block", name: "Code", view: organismMedia("code-block") },
        {
          slug: "claude-narrator",
          name: "Narrator",
          view: organismMedia("claude-narrator"),
        },
        { slug: "tooltip", name: "Tooltip", view: organismSite("tooltip") },
      ],
    },
    {
      slug: "table",
      title: "Table, Form & Accordion",
      text: [
        "The research table, an index of posts to filter, sort, and open, then the form, the accordion, and a case study in a panel that slides in from the side.",
        "Reveals, transitions, and motion like the panel’s are things I prototyped as options for the team to choose from.",
      ],
      parts: [
        { slug: "table", name: "Table", view: organismContent("table") },
        { slug: "form", name: "Form", view: organismArticle("form") },
        {
          slug: "accordion",
          name: "Accordion",
          view: organismContent("accordion"),
        },
        { slug: "fly-out", name: "Fly-out", view: organismContent("fly-out") },
      ],
    },
    {
      slug: "media",
      title: "Quotes & Media",
      text: [
        "What people say, one at a time or in a row, then pictures and videos under tabs, and a playlist beside its video.",
      ],
      parts: [
        { slug: "quotes", name: "Quotes", view: organismMedia("quotes") },
        {
          slug: "media-carousel",
          name: "Media",
          view: organismMedia("media-carousel"),
        },
      ],
    },
    {
      slug: "company",
      title: "Company",
      text: [
        "The About and Careers pages. I put pages like these together from the system’s parts, carried each one down to a tablet and a phone, and addressed the client’s comments.",
      ],
      parts: [
        { slug: "about", name: "About", view: template("about") },
        { slug: "careers", name: "Careers", view: template("careers") },
      ],
    },
    {
      slug: "news",
      title: "News & Models",
      text: [
        "Every post with the newest at the top, and a model’s page: what it does, what it costs, and how it scores.",
      ],
      parts: [
        { slug: "news", name: "News", view: template("news") },
        { slug: "model", name: "Model", view: template("model") },
      ],
    },
    {
      slug: "research",
      title: "Research",
      text: [
        "A research team’s page with its reports, and a research program’s with its findings.",
      ],
      parts: [
        {
          slug: "threat-intelligence",
          name: "Threat Intelligence",
          view: template("threat-intelligence"),
        },
        {
          slug: "economic-futures",
          name: "Economic Futures",
          view: template("economic-futures"),
        },
      ],
    },
  ],
}
