// The slugs of /work/plasmic's tabs that have a page, for the route's
// loader. Kept apart from years.ts, which imports every year's dives and
// the whole product kit with them: a loader is part of the site's entry
// script, so reading the list from there put all of Plasmic in every page's
// first download. Keep it in step with YEARS (those with dives).
export const YEAR_SLUGS: ReadonlyArray<string> = [
  "research",
  "2020",
  "2021",
  "2022",
  "2023",
]
