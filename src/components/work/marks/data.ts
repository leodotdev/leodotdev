// /work/marks' data: the family of product logos in the Figma file
// (`xpitdOFBzGRO5K7ELq4cCj`). The first 36 are the drawn ones of its main
// sheet, in the sheet's own order; `m37` on are products the sheet does not
// have, whose finished marks are in the lockups on the file's second page
// (Leo, 2026-12-03: "a bunch are missing, check page 2 of figma file").
// The products are Facebook's internal tools, and their names are not in
// this repo or on the page (Leo, 2026-12-03: "hide the names and say why
// they are hidden"): a mark is known here by a number, and `name` is only
// how long its name is, in three sizes, for the bar that stands in for it.
// `over` is a name on two lines, as the file's lockups set a product that
// belongs to a larger one: a small line over the name. A mark's picture is
// its SVG (glyphs.ts). A mark with `frames` has that many iterations in
// the file, the rows of 32px frames beside the sheet (and, for one, the
// older lockups of the second page), oldest first: each is a vector of its
// own in public/work/marks/frames/<id>.json, fetched when the mark is
// played. Both are cut from the file's exports by a script kept outside
// the repo.

export type Mark = {
  id: string
  /** How long the product's name is: 1 short, 2 medium, 3 long. */
  name: 1 | 2 | 3
  /** The name is on two lines: a small one over it. */
  over?: boolean
  /** How many iterations it can be played back through. */
  frames?: number
}

export const MARKS: Array<Mark> = [
  { id: "m01", name: 2, frames: 7 },
  { id: "m02", name: 2 },
  { id: "m03", name: 1, frames: 4 },
  { id: "m04", name: 1 },
  { id: "m05", name: 3 },
  { id: "m06", name: 2, frames: 5 },
  { id: "m07", name: 2 },
  { id: "m08", name: 1 },
  { id: "m09", name: 3 },
  { id: "m10", name: 3, frames: 4 },
  { id: "m11", name: 1, frames: 9 },
  { id: "m12", name: 1, frames: 21 },
  { id: "m13", name: 3, frames: 5 },
  { id: "m14", name: 2, frames: 11 },
  { id: "m15", name: 1, frames: 49 },
  { id: "m16", name: 2, frames: 17 },
  { id: "m17", name: 2, frames: 11 },
  { id: "m18", name: 1, frames: 4 },
  { id: "m19", name: 1, frames: 9 },
  { id: "m20", name: 1 },
  { id: "m21", name: 1 },
  { id: "m22", name: 1, frames: 6 },
  { id: "m23", name: 3, frames: 4 },
  { id: "m24", name: 2, frames: 3 },
  { id: "m25", name: 2, frames: 7 },
  { id: "m26", name: 1, frames: 3 },
  { id: "m27", name: 3, frames: 7 },
  { id: "m28", name: 3, frames: 12 },
  { id: "m29", name: 1, frames: 7 },
  { id: "m30", name: 2, frames: 4 },
  { id: "m31", name: 2, frames: 4 },
  { id: "m32", name: 3, frames: 31 },
  { id: "m33", name: 1 },
  { id: "m34", name: 1, frames: 9 },
  { id: "m35", name: 2, over: true },
  { id: "m36", name: 2, frames: 35 },
  { id: "m37", name: 1, frames: 8 },
  { id: "m38", name: 1, frames: 5 },
  { id: "m39", name: 3, frames: 20 },
  { id: "m40", name: 3, frames: 30 },
  { id: "m41", name: 2, frames: 13 },
  { id: "m42", name: 1, over: true },
  { id: "m43", name: 2, over: true },
  { id: "m44", name: 1, over: true },
  { id: "m45", name: 2, over: true, frames: 7 },
  { id: "m46", name: 1, frames: 71 },
]
