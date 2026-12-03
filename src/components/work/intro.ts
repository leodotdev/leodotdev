/**
 * The classes of a work project's introduction (the band under the header
 * on every project: its title, a paragraph, and its facts), shared by the
 * five projects' layouts so they stay alike.
 *
 * The facts are a row under the paragraph, four across (two on a phone).
 * For an hour on 2026-12-03 they were a list down the right three columns,
 * beside the paragraph (Leo: "move the meta to the right cols"); he had
 * them put back ("go back to h stack for project meta"), and the paragraph
 * back to nine columns wide, as every paragraph block is.
 */
export const INTRO = {
  header: "flex flex-col gap-6 px-6 py-12 md:px-12",
  /** The title and the paragraph. */
  lead: "flex flex-col gap-3",
  title: "text-headline font-semibold text-balance",
  text: "max-w-cols-9 text-pretty text-muted-foreground",
  facts: "grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4",
}
