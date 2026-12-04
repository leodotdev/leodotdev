/**
 * The opening of a tab of a work project: a headline and a paragraph, set
 * as the project's own introduction is (Leo, 2026-12-02: "every tab should
 * have a headline and paragraph, just like the project. write about what
 * the tab means and my involvement. I'll fix details later"). It is the
 * first thing under the docs' bar, before the tab's strip or first chapter.
 *
 * The words are a draft in Leo's voice, for him to correct. Of his part
 * they say only what he has said of it: on the two design systems, that he
 * was the third designer, brought in to build and fine-tune the system;
 * that he standardized layouts, assembled templates, and accounted for
 * device sizes and accessibility practice; that he helped build the type
 * ramps and spacing scales, and contrast tested the colors the team chose;
 * that he prototyped motion as options; that he addressed the clients'
 * comments; and, on Claude.com only, Quality Assurance. (The Sticker Tool
 * was a rapid design sprint: he was very briefly dispatched to an internal
 * team that had no designer.) The palettes, the
 * typefaces, the icons, and the illustrations were not his. A choice is
 * "ours"; what he did himself is "I".
 */
const INTROS: Partial<Record<string, { title: string; text: string }>> = {
  "claude/overview": {
    title: "Overview",
    text: "I joined as the third designer on the team, brought in to build and fine-tune the system, assemble its templates, and see the pages through Quality Assurance.",
  },
  "claude/atoms": {
    title: "Atoms",
    text: "The smallest parts of the system: color, typography, layout, and iconography. The palette, the typefaces, and the icons came from the client. Our part was to make a system of them: I helped build the type ramps and the spacing scales, and I contrast tested the colors we chose for each theme.",
  },
  "claude/molecules": {
    title: "Molecules",
    text: "Atoms put together into the small components a page is made of: buttons and links, forms, menus, and the tooltip. I laid each one out in flexbox and grid, worked out its colors across the five themes with the team, and accounted for device sizes and accessibility practice.",
  },
  "claude/organisms": {
    title: "Organisms",
    text: "Whole sections of a page, built from the molecules: the navigation, heroes, cards, tabs, carousels, and more. I improved and standardized their layouts so that a section holds up from a desktop to a phone, and I prototyped reveals, transitions, and motion as options for the team to choose from.",
  },
  "claude/templates": {
    title: "Templates",
    text: "I put these pages together from the system’s parts, carried each one down to a tablet and a phone, and addressed the client’s comments. Once they were implemented, I did extensive QA with the team, testing across browsers and devices.",
  },
  "anthropic/overview": {
    title: "Overview",
    text: "The finished site in clips and stills, then the system behind it, group by group. I was the third designer on the team, brought in to build and fine-tune the system and to assemble its page templates.",
  },
  "anthropic/atoms": {
    title: "Atoms",
    text: "The foundations and the smallest parts built on them: color, typography, grids and spacing, and effects, then captions, headlines, and media. The palette and the typefaces came from the client. I helped build the type ramps and the spacing scales and applied them, and I contrast tested the colors we chose for each theme.",
  },
  "anthropic/molecules": {
    title: "Molecules",
    text: "Atoms put together into small components: buttons, fields, menus, tabs, pagination, and the pieces of a post. I laid each one out in flexbox and grid, worked out its colors across the five themes with the team, and accounted for device sizes and accessibility practice.",
  },
  "anthropic/organisms": {
    title: "Organisms",
    text: "Whole sections of a page, built from the molecules: the header and footer, heroes, cards and lists, the parts of a long article, tables, quotes, and media. I improved and standardized their layouts across device sizes, and I prototyped reveals, transitions, and motion as options for the team to choose from.",
  },
  "anthropic/templates": {
    title: "Templates",
    text: "I put pages like these together from the system’s parts, carried each one down to a tablet and a phone, and addressed the client’s comments.",
  },
  "amo/overview": {
    title: "Overview",
    text: "The research behind the exercise, from my FigJam board: notes from using Contacts as it is, where it sits among the apps people keep up with each other in, first sketches, other people’s wishes for it, and the rule I set myself. I worked alone, over a weekend.",
  },
  "amo/design": {
    title: "Design",
    text: "The ten screens I designed that weekend, two phones to a figure, each one a working copy you can use. A demo cursor goes through them with the notes I wrote under each screen.",
  },
  "internal/overview": {
    title: "Overview",
    text: "Internal.io’s product already worked. What its engineers needed was a design to build toward, so I spent a few days on one high-fidelity pass and skipped the wireframes. The idea was to take interface away: fewer lines and boxes, so the content sets the hierarchy, and one frame that holds from view to view, so moving through an app never feels like starting over. Below is that design, working. A tour runs through it, with a note at each decision.",
  },
  "internal/views": {
    title: "Views",
    text: "Every view I designed, each a working copy you can use: the apps a team has, an app’s first page, its records as a table and as a board, one record’s page, and the form for a new one. The two dots switch the app between dark and light.",
  },
  "internal/system": {
    title: "System",
    text: "What the views are made of. The colors are Radix Colors’ ramps, and the emoji are Twemoji, both open source; my part was deciding which step does what in each theme, and using an emoji as each app’s and each page’s icon. Everything else is one interactive element, in two sizes of type.",
  },
  "internal/explorations": {
    title: "Explorations",
    text: "Three alternatives I kept in the file beside the views: another set of colors, a table with lines between its rows, and tabs on a track.",
  },
  // (Goldsky: drafts in Leo's voice, of his part only what his README for
  // the exercise says, written afresh.)
  "goldsky/overview": {
    title: "Overview",
    text: "Where it started: the explorers I looked at keep their search public, not behind a login, so I moved this one out of the app and onto the website, and wireframed each state on my FigJam board. The tabs after it have the result, each state a working copy: a page that opens ready to search, results as you type, and an address’s own page.",
  },
  "goldsky/explore": {
    title: "Explore",
    text: "I put Explore first in the site’s navigation, ahead of the marketing pages, and the page opens with its field focused, so a search starts at the first keystroke. Before anything is typed, the dropdown already helps: recent and suggested addresses over a few of the network’s numbers. I built the views on a community library of Radix Themes and Tabler’s icons, with one component of my own, the metric card. The two dots switch them between light and dark.",
  },
  "goldsky/partial": {
    title: "Partial Results",
    text: "The file draws the page before a search and the page after it; this state, between them, follows my wireframes. As an address or a name is typed, what matches comes up with the match highlighted, and a clear match shows its numbers already.",
  },
  "goldsky/address": {
    title: "Address",
    text: "An address’s own page, gathered and ordered to be scanned: who it is, what it is worth, and its tokens and transactions, on a steady vertical rhythm that reads in an F from the top. The data is real, not placeholder text. I’m new to crypto myself, so I kept the labels plain and the path from a search to an address short.",
  },
  // (PowerSearch: drafts that describe the tabs and say nothing of Leo's
  // part, which he has not told yet.)
  "powersearch/overview": {
    title: "Overview",
    text: "The search at work. A tour runs through it: the typeahead at rest, a name found by four letters, a field and its value, an owner field that takes two people, and a recent search chosen whole. Try it yourself: everything here can be typed and clicked.",
  },
  "powersearch/typeahead": {
    title: "Typeahead",
    text: "Our design file set out the search one state at a time, each frame titled with what it shows and annotated with how it should behave. Here every state is working, started where its frame is and acted out.",
  },
  "stickers/overview": {
    title: "Overview",
    text: "Where the project started: the Story Creation team’s UX research into the old tool, which I was handed when I was dispatched to them, a team with no designer of its own.",
  },
  "stickers/catalog": {
    title: "Catalog",
    text: "Finding one sticker in the old tool meant scrolling, or pasting its ID into the browser’s find. I designed one list of every sticker, with a search that takes filters, where a row opens to its assets.",
  },
  "stickers/preview": {
    title: "Tray Preview",
    text: "The tray is what people see in the camera, and its order was kept by hand, one index at a time. I put the tray beside the list, so a sticker is dragged to its place and seen as it will be.",
  },
  "stickers/details": {
    title: "Details",
    text: "A gatekeeper or a collection each took a form and a refresh. I designed one panel for one sticker: its assets, gatekeepers, collections, and activity, changed in place.",
  },
  "stickers/bulk": {
    title: "Bulk Edit",
    text: "Most fields took one input at a time. I designed Bulk Edit: select any number of stickers and make one change to all of them.",
  },
  "stickers/upload": {
    title: "Upload",
    text: "Uploading was one sticker, then a refresh, then a search for it. I designed a dialog that takes several stickers at once, each named, labelled, grouped, and put in order before any is added.",
  },
  "stickers/explorations": {
    title: "Explorations",
    text: "The two rounds before the last, as frames from my design file. It was a rapid sprint: three rounds in all.",
  },
  "plasmic/overview": {
    title: "Overview",
    text: "Four years of one product: each year as a tab, then the parts of the product followed from year to year. I was Plasmic’s founding designer, and what is shown here is rebuilt from my own design files.",
  },
  "plasmic/research": {
    title: "Research",
    text: "Before 2020, and before I redesigned anything: my research into the product as it stood. I named its parts, regrouped them, and drew a north star to aim for.",
  },
  "plasmic/2020": {
    title: "2020",
    text: "My first year as the founding designer, and the year the editor took its shape: from the first dark comps to the light editor, with the tree, arenas, variants, layout, tokens, a team working at once, and code with its history.",
  },
  "plasmic/2021": {
    title: "2021",
    text: "The year the editor was docked again. I designed the project panel, behavioral components, recording from the canvas, data, teams and plans, and connecting a codebase.",
  },
  "plasmic/2022": {
    title: "2022",
    text: "A year of trying the editor’s shell other ways: panels as tabs, then the ribbon, a concept car with every control over the canvas, and the way back to a rail. Alongside it I designed A/B tests, a CMS, components that act, and a site’s settings.",
  },
  "plasmic/2023": {
    title: "2023",
    text: "My last full year: breadcrumbs in the editor, a team on one page, branches, publishing with tests, logic, an app builder, and Copilot.",
  },
}

export function TabIntro({ tab }: { tab: string }) {
  const intro = INTROS[tab]
  if (!intro) return null
  return (
    <header className="flex flex-col gap-3 pb-12">
      <h2 className="text-headline font-semibold text-balance">
        {intro.title}
      </h2>
      <p className="max-w-cols-9 text-pretty text-muted-foreground">
        {intro.text}
      </p>
    </header>
  )
}
