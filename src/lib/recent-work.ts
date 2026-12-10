/**
 * The "Recent work" section's entries, written by hand here (not in the
 * /admin CMS). The section only shows at leo.dev/work, an unlisted link:
 * see src/routes/_site/work.index.tsx.
 */
export type RecentWork = {
  title: string
  /** One line on what it is. */
  summary: string
  /**
   * The mark shown before the title: a file in `public/`, drawn like the
   * experience logos (a 72px square). A work without one shows its first
   * letter.
   */
  logo?: string
  /** Clip the mark to a circle, for a logo drawn as one. */
  roundLogo?: boolean
  /**
   * Draw the mark's tile a little smaller than the avatar's 32px, centered
   * in its place, for a dark tile that reads larger than the light ones.
   */
  smallLogo?: boolean
  /** Who it was for, shown on the right: a client, or the company he was at (Plasmic, Facebook). */
  client?: string
  /** When, written like the experience list's dates ("2025–'26"). */
  year: string
  /** The work's own page on this site (a route under /work). */
  to?:
    | "/work/claude"
    | "/work/anthropic"
    | "/work/plasmic"
    | "/work/amo"
    | "/work/internal"
    | "/work/marks"
    | "/work/stickers"
    | "/work/powersearch"
    | "/work/goldsky"
  /** An outside link, for a work without its own page. */
  href?: string
}

export const recentWork: Array<RecentWork> = [
  {
    title: "Anthropic.com, Design System & Web Design",
    summary:
      "Components, patterns, and pages for the new Anthropic.com website.",
    logo: "/logo-anthropic.svg",
    client: "Design Business Company",
    year: "2026",
    to: "/work/anthropic",
  },
  {
    title: "Claude.com, Design System & Web Design",
    summary:
      "Components, patterns, pages, and QA for the new Claude.com website.",
    logo: "/logo-claude.svg",
    client: "Design Business Company",
    year: "2025–'26",
    to: "/work/claude",
  },
  // Goldsky is hidden for now too (Leo, 2026-12-09: "and hide goldsky (no
  // show more btn)"): the list is three rows, so it has no Show more. Its
  // page, /work/goldsky, is still there.
  // {
  //   // (Built on the night of 2026-12-03; the title and line are mine, for
  //   // Leo to change. Its mark is the file's own, which he redrew as a vector
  //   // for the exercise: public/logo-goldsky.svg. Its view has room round
  //   // the mark, so it is drawn about 26px across in the row's 32px avatar:
  //   // Leo, 2026-12-04, "a little smaller"; it filled the avatar.)
  //   title: "Goldsky Explorer Design Exercise",
  //   summary: "A public explorer for a blockchain data company.",
  //   logo: "/logo-goldsky.svg",
  //   client: "Goldsky",
  //   year: "2024",
  //   to: "/work/goldsky",
  // },
  // Plasmic is hidden for now (Leo, 2026-11-23); its page, /work/plasmic,
  // is still there. To list it again, take these lines out of the comment.
  // With it back the list is four rows, so it starts with three and Show
  // more.
  // {
  //   title: "Plasmic",
  //   summary:
  //     "A visual tool for building React apps, year by year, rebuilt from the design files.",
  //   logo: "/logo-pl.svg",
  //   client: "Plasmic",
  //   year: "2020–'24",
  //   to: "/work/plasmic",
  // },
  // The Contacts exercise, Internal.io, and the internal tools' logos are
  // hidden for now (Leo, 2026-12-09: "hide these projects for now"); their
  // pages, /work/amo, /work/internal, and /work/marks, are still there.
  // {
  //   // (The row's title, as Leo set it on 2026-12-03; the page's own
  //   // headline is unchanged.)
  //   title: "iOS Contacts Product Design Exercise",
  //   summary:
  //     "A weekend design exercise as part of hiring for a French-based startup.",
  //   // (Amo's own mark: its whole wordmark, from its site's icon file at
  //   // amo.co, set across a white tile. The icon itself shows only the
  //   // first letter, cut off at the tile's edge, which Leo did not want:
  //   // 2026-11-23.)
  //   logo: "/logo-amo.svg",
  //   client: "Amo",
  //   year: "2023",
  //   to: "/work/amo",
  // },
  // {
  //   // ("Design Sprint", not "Design Polish": Leo, 2026-12-03.)
  //   title: "Internal.io Design Sprint",
  //   summary:
  //     "A few days of high-fidelity design for a startup’s working product.",
  //   // Its mark as its X account shows it (Leo, 2026-12-03: "use something
  //   // more like this for the internal.io avatar", with the picture): a
  //   // purple square and a white dot on a dark tile, drawn from his picture
  //   // (public/logo-internal.svg). For an hour it was the file's wordmark.
  //   // Its tile is drawn at 26px in the row's 32px place (`smallLogo`), the
  //   // avatar itself made smaller so its corners are the others' (Leo,
  //   // 2026-12-04: "and this one smaller", then "can the internal avatar logo
  //   // squircle be the same size as the anthropic and amo ones", then, at
  //   // their size, "internal one is too big again": a dark tile reads larger
  //   // than Amo's white one and Anthropic's ivory one on a light page).
  //   logo: "/logo-internal.svg",
  //   smallLogo: true,
  //   client: "Internal.io",
  //   year: "2021",
  //   to: "/work/internal",
  // },
  // {
  //   title: "Internal Tools Logo Design",
  //   summary:
  //     "A family of app logos for the services Facebook’s internal teams work with.",
  //   // (The family's first mark, in its blue, on no tile of its own, about
  //   // 27px across in the row's 32px avatar: public/logo-marks.svg; Leo,
  //   // 2026-12-04: "just use the logo, dont put it in a box here", then
  //   // "make this logo avatar bigger", from 22px.)
  //   logo: "/logo-marks.svg",
  //   client: "Facebook",
  //   year: "2018–'20",
  //   to: "/work/marks",
  // },
  // PowerSearch is hidden for now (Leo, 2026-12-04: "lets hide power
  // search project for now"); its page, /work/powersearch, is still there.
  // {
  //   // (Built on the night of 2026-12-03 from the Figma file alone; the
  //   // title and line are mine, for Leo to change. His part: one of a team
  //   // of internal designers from across the company, 2026-12-04.)
  //   title: "PowerSearch Product Design",
  //   summary:
  //     "A search field for Facebook’s internal tools that turns a query into tokens.",
  //   logo: "/logo-fb.svg",
  //   client: "Facebook",
  //   year: "2018–'20",
  //   to: "/work/powersearch",
  // },
  {
    // (The row's title, as Leo set it on 2026-12-03; the page's own
    // headline is unchanged.)
    title: "Stories Sticker Tool, Product Design Sprint",
    summary:
      "The internal tool for managing global stickers in Facebook and Instagram Stories.",
    // The same mark as Facebook's row in the Experience list (Leo,
    // 2026-12-02); it was the 2019 mark from the design file's own rail.
    logo: "/logo-fb.svg",
    client: "Facebook",
    year: "2019",
    to: "/work/stickers",
  },
]

/**
 * The other projects with a page of their own, for the end of a project
 * (`OtherProjects`): the listed ones, in the list's order from the one
 * after `to` round to the one before it. A project that is not listed
 * (Plasmic, while it is hidden) gets them all, from the first.
 */
export function worksAfter(to: NonNullable<RecentWork["to"]>) {
  const pages = recentWork.filter((work) => work.to)
  const at = pages.findIndex((work) => work.to === to)
  return at < 0 ? pages : [...pages.slice(at + 1), ...pages.slice(0, at)]
}
