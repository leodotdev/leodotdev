/**
 * The classes of a work project's introduction (the band under the header
 * on every project: its title, a paragraph, and its facts), shared by the
 * five projects' layouts so they stay alike.
 *
 * From 961px, where the page has its twelve columns, the facts are a list
 * down the right three, beside the paragraph, which is eight columns wide
 * with one left empty between them (Leo, 2026-12-03, of the grid view: "move
 * the meta to the right cols, also reduce the p 1 col, so there's a col
 * space betwn p and meta list"; the facts were a row of four under a
 * paragraph nine columns wide). The title has the row above to itself, and
 * the facts start level with the paragraph. Narrower, the facts stay under
 * the paragraph: four across on a tablet, two on a phone.
 */
export const INTRO = {
  header:
    "flex flex-col gap-6 px-6 py-12 md:px-12 min-[961px]:grid min-[961px]:grid-cols-12 min-[961px]:gap-x-6 min-[961px]:gap-y-3",
  /** The title and the paragraph: one block until the header is a grid. */
  lead: "flex flex-col gap-3 min-[961px]:contents",
  title: "text-headline font-semibold text-balance min-[961px]:col-span-12",
  text: "max-w-cols-8 text-pretty text-muted-foreground min-[961px]:col-span-8 min-[961px]:max-w-none",
  facts:
    "grid grid-cols-2 gap-x-6 gap-y-4 md:max-[960px]:grid-cols-4 min-[961px]:col-span-3 min-[961px]:col-start-10 min-[961px]:grid-cols-1 min-[961px]:content-start",
}
