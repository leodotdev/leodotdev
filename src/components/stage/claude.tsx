import { BasicsBento } from "@/components/stage/claude-basics"
import { ClipsStrip } from "@/components/stage/clips"
import {
  CardsPage,
  ControlsPage,
  NavPage,
  HeroCenter,
  HeroColumns,
  HeroStagger,
} from "@/components/stage/claude-organisms"
import type { StageProject } from "@/components/stage/types"

// The Claude.com project as the Stage plays it (Leo, 2026-12-09: "removed
// project tab layout, more a detailed slide show", then "segments are
// everything, tabs and sections as 1 long timeline… atoms can be 1 segment
// and molecules 1 also and organisms can be 3-4 segments and templates 5"):
// eleven segments, each a title, the paragraphs under the Stage, and the
// docs' own parts to show in it, one at a time, picked at the Stage's top
// left.
//
// The paragraphs are where the project is told now, his part in it
// included: what the figures' annotations used to say is written into them
// ("lets get rid of notes and annotations and highlights for this. bring
// the story of annotations into the paragraph(s)"). They are a draft he has
// not read, and say of his part only what he has said of it.

const part = (slug: string, name: string) => ({ slug, name })

export const CLAUDE: StageProject = {
  to: "/work/claude",
  accent: "claude",
  night: "dark-3",
  facts: [
    [
      "My Role",
      ["Design System Designer", "Web Designer", "Quality Assurance"],
    ],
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
    ["Year", ["2025–'26"]],
  ],
  segments: [
    {
      slug: "overview",
      title: "Claude.com",
      caption: (
        <>
          Clips by{" "}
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
        "A new marketing site for Claude, designed with Design Business Company in 2025–'26. The lead designers and the client had settled the creative direction before I joined as the third designer. My job was to carry it out: turn the layouts into a system, make every page hold up on a phone, and see the built site through Quality Assurance.",
        "The system is atomic: atoms make molecules, molecules make organisms, and organisms make the templates every page is built from. The rest of this goes up through it a level at a time.",
      ],
      parts: [
        {
          slug: "clips",
          name: "Clips",
          view: ClipsStrip,
          plain: true,
          time: 20000,
        },
      ],
    },
    {
      slug: "basics",
      title: "Atoms & Molecules",
      text: [
        "The smallest parts of the system: color, typography, layout, and iconography. The palette, the typefaces, the icons, and the illustrations came from the client, Anthropic. Our part was to make a system of them.",
        "Spacing varied from section to section when I started. I set up the spacing variables, replaced the raw values by hand, and rebuilt the sections in auto layout without changing their look. I also fine-tuned and documented the type ramp, and adjusted a color’s step wherever it looked off on one of the five themes.",
        "Atoms put together make the small components a page is made of: buttons and links, forms, menus, and the tooltip. I fleshed out the states of each one, went over them with the other designers, and adjusted until they were right. Focus states and reduced motion were part of my accessibility testing.",
      ],
      parts: [
        { slug: "basics", name: "Basics", view: BasicsBento, time: 24000 },
      ],
    },
    {
      slug: "navigation",
      title: "Organisms: Navigation & Footer",
      text: [
        "The site header and the footer that ends every page. The header’s menus are all built one way, which I standardized, and each is laid out on the page’s grid. Narrow the window and it folds into a mobile menu with variants of its own. Some templates take a second bar under it and some don’t, and I assembled both kinds.",
        "With Claude Code, I prototyped the header’s menus, on desktop and on a phone, and a footer that kept its links folded away until you reached for them. We chose to show everything at once. The prompt input isn’t my design; I made it a component, then documented and tested it.",
      ],
      caption: "A page, top to foot",
      parts: [{ slug: "nav", name: "Navigation", view: NavPage, time: 30000 }],
    },
    {
      slug: "heroes",
      title: "Organisms: Heroes & Headers",
      text: [
        "What opens a page, and what opens each of its sections. I improved and standardized these layouts so that a section holds up from a desktop down to a phone.",
      ],
      caption: "A Solutions page",
      parts: [
        { slug: "hero-columns", name: "2 Columns", view: HeroColumns },
        { slug: "hero-stagger", name: "Stagger", view: HeroStagger },
        { slug: "hero-center", name: "1 Column", view: HeroCenter },
      ],
    },
    {
      slug: "cards",
      title: "Organisms: Cards & Prompts",
      text: [
        "Link and video cards, the prompt box, the artifact viewer, and the cards that sit in a long page’s margins. A card has a least and a most width, and limits like those are among the heuristics I standardized. The video card is nothing new: I assembled it from atoms the system already had. The artifact viewer has five device sizes, each laid out on its own and not shrunk from the largest.",
        "The margin cards live in the page’s gutters, so I gridded the page to leave room for them, and where several share a gutter they reuse the carousel instead of adding a new pattern.",
      ],
      caption: "A product page",
      parts: [{ slug: "cards", name: "Cards", view: CardsPage, time: 24000 }],
    },
    {
      slug: "controls",
      title: "Organisms: Controls, Proof & Media",
      text: [
        "Controls that show one thing at a time, then customers’ words and logos, and video. The tabs fold their extras into a menu as they narrow. The space between the accordion’s rows comes off the spacing scale. The testimonial holds up with a logo or without one.",
        "The video opens in a lightbox that darkens the page behind it, and the reel’s playhead follows the pointer.",
      ],
      caption: "A support page",
      parts: [
        {
          slug: "controls",
          name: "Controls",
          view: ControlsPage,
          time: 30000,
        },
      ],
    },
    {
      slug: "home",
      title: "Home",
      text: [
        "The home page, built from the organisms. I put most of the templates together from the system’s parts. Once a desktop page was approved, I designed its phone version, and a tablet version where it needed one, and addressed the client’s comments.",
      ],
      parts: [part("home", "Home")],
    },
    {
      slug: "products",
      title: "Products",
      text: [
        "The Claude Code and API pages. Once the templates were implemented in Webflow, I did Quality Assurance on the built pages and logged around a hundred issues, from small visual slips to slow loading and broken phone layouts. Some led back to the system, so I updated the designs there too.",
      ],
      parts: [part("claude-code", "Claude Code"), part("api", "API")],
    },
    {
      slug: "customers",
      title: "Customers",
      text: [
        "One customer’s story, and the index of them all, as a grid or a list. The story’s margins carry the same cards the system’s other long pages do.",
      ],
      parts: [
        part("customer-story", "Story"),
        part("customer-story-index", "Index"),
      ],
    },
    {
      slug: "pricing",
      title: "Pricing & Plans",
      text: ["Plans and prices, a page for each plan, and the contact forms."],
      parts: [
        part("pricing", "Pricing"),
        part("plans-max", "Max"),
        part("plans-team", "Team"),
        part("plans-enterprise", "Enterprise"),
        part("contact-sales", "Contact Sales"),
      ],
    },
    {
      slug: "solutions",
      title: "Solutions",
      text: [
        "A page per solution, six in all. Catching what only shows on the built page, like a card changing its layout as it narrows, was part of my Quality Assurance.",
      ],
      parts: [
        part("solutions-ai-agents", "AI Agents"),
        part("solutions-coding", "Coding"),
        part("solutions-customer-support", "Customer Support"),
        part("solutions-education", "Education"),
        part("solutions-financial-services", "Financial Services"),
        part("solutions-government", "Government"),
      ],
    },
  ],
}
