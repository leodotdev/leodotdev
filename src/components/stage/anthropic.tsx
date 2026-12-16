import {
  organismArticle,
  organismSite,
  template,
} from "@/components/stage/anthropic-live"
import {
  CARDS_STOPS,
  CardsListsPage,
  MEDIA_STOPS,
  MediaPage,
  TABLE_STOPS,
  TablePage,
} from "@/components/stage/anthropic-pages"
import { AnthropicBasics } from "@/components/stage/anthropic-basics"
import { POST_STOPS, PostPage } from "@/components/stage/anthropic-post"
import { SITE_STOPS, SitePage } from "@/components/stage/anthropic-site"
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
  night: "slate",
  facts: [
    ["My Role", ["Design System Designer", "Web Designer"]],
    [
      "Design Team",
      [
        <a
          key="Jordan Egstad"
          className="hover:text-tint hover:underline"
          href="https://x.com/jordanegstad"
          target="_blank"
          rel="noreferrer"
        >
          Jordan Egstad
        </a>,
        <a
          key="Stewart Scott-Curran"
          className="hover:text-tint hover:underline"
          href="https://x.com/stewartsc"
          target="_blank"
          rel="noreferrer"
        >
          Stewart Scott-Curran
        </a>,
        "Leo Succar",
      ],
    ],
    [
      "Client",
      [
        <span key="client">
          <a
            key="Anthropic"
            className="hover:text-tint hover:underline"
            href="https://www.anthropic.com/"
            target="_blank"
            rel="noreferrer"
          >
            Anthropic
          </a>{" "}
          via{" "}
          <a
            key="Design Business Company"
            className="hover:text-tint hover:underline"
            href="https://dbco.online/"
            target="_blank"
            rel="noreferrer"
          >
            Design Business Company
          </a>
        </span>,
      ],
    ],
    ["Year", ["2026"]],
  ],
  segments: [
    {
      slug: "overview",
      title: "Anthropic.com",
      caption: (
        <>
          Clips & stills by{" "}
          <a
            className="hover:text-tint hover:underline"
            href="https://dbco.online/"
            target="_blank"
            rel="noreferrer"
          >
            Design Business Company
          </a>
        </>
      ),
      text: [
        "A redesign of Anthropic’s site, designed with Design Business Company in 2026. The lead designers and the client had settled the creative direction before I joined as the third designer. My job was to carry it out: turn the layouts into a system, and make every page hold up on a phone.",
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
        "Spacing varied from section to section when I started. I set up the spacing variables, replaced the raw values by hand, and rebuilt the sections in auto layout without changing their look. I also fine-tuned and documented the type ramps, and adjusted a color’s step wherever it looked off on one of the five themes.",
      ],
      parts: [
        { slug: "basics", name: "Basics", view: AnthropicBasics, time: 24000 },
      ],
    },
    {
      slug: "post",
      title: "Organisms: Posts",
      text: [
        "Much of the site is long reading, so the system has parts made for it, shown here in one post: a table of contents that stays under the header, who wrote a piece and when, a player to listen to it, and the cover that plays a video.",
        "Then the text itself, with its drop caps, citations, footnotes, and quotes, code to read, Claude at work in a terminal, the notes that open from the text, and a narrator held in the corner.",
        "I accounted for device sizes, focus states, and reduced motion. These pages are set in the type ramps I fine-tuned.",
      ],
      parts: [
        // One figure, a skeleton post with every piece in it, the subnav
        // and the metadata first (Leo, 2026-12-09: "subnav and metadata
        // should be 1st"), and what was the Article segment after them
        // ("bring article into this Post pieces too").
        {
          slug: "post",
          name: "A Post",
          view: PostPage,
          stops: POST_STOPS,
          time: 60000,
        },
      ],
    },
    {
      slug: "site",
      title: "Organisms: Header & Footer",
      text: [
        "What begins and ends every page: the header with its menus, the menu opened wide, and two calls over the site’s directory.",
        "I improved and standardized layouts like these across device sizes. The header changes its layout as the window narrows, down to the mark alone on a phone.",
      ],
      // One page, the header at its top and the footer at its end (Leo,
      // 2026-12-09: "header & footer should be in 1 preview").
      parts: [
        {
          slug: "site",
          name: "A Page",
          view: SitePage,
          stops: SITE_STOPS,
          time: 50000,
        },
      ],
    },
    {
      slug: "heroes",
      title: "Organisms: Heroes",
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
      title: "Organisms: Cards & Lists",
      text: [
        "Figures that make a point, cards for posts, downloads, and customers, and the lists a page gathers its posts in.",
        "Each is laid out on the page’s grid and holds up from a desktop down to a phone.",
      ],
      parts: [
        {
          slug: "cards",
          name: "Cards & Lists",
          view: CardsListsPage,
          stops: CARDS_STOPS,
          time: 80000,
        },
      ],
    },
    {
      slug: "table",
      title: "Organisms: Table, Form & Accordion",
      text: [
        "The research table, an index of posts to filter, sort, and open, then the form, the accordion, and a case study in a panel that slides in from the side.",
        "For text too long for its cell in the table, I prototyped a marquee with Claude Code as a side exploration.",
      ],
      parts: [
        {
          slug: "table",
          name: "Table, Form & Accordion",
          view: TablePage,
          stops: TABLE_STOPS,
          time: 110000,
        },
      ],
    },
    {
      slug: "media",
      title: "Organisms: Quotes & Media",
      text: [
        "What people say, one at a time or in a row, then pictures and videos under tabs, and a playlist beside its video.",
      ],
      parts: [
        {
          slug: "media",
          name: "Quotes & Media",
          view: MediaPage,
          stops: MEDIA_STOPS,
          time: 35000,
        },
      ],
    },
    {
      slug: "company",
      title: "Company",
      text: [
        "The About and Careers pages. I put most of the templates together from the system’s parts. Once a desktop page was approved, I designed its phone version, and a tablet version where it needed one, and addressed the client’s comments.",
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
