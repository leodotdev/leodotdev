// /work/marks' data: the family of product logos in the Figma file
// (`xpitdOFBzGRO5K7ELq4cCj`). The first 36 are the drawn ones of its main
// sheet, in the sheet's own order; `m37` on are products the sheet does not
// have, whose finished marks are in the lockups on the file's second page
// (Leo, 2026-12-03: "a bunch are missing, check page 2 of figma file").
// The products are Facebook's internal tools, and their names are not in
// this repo or on the page (Leo, 2026-12-03: "hide the names and say why
// they are hidden"): a mark is known here by a number. What is kept of a
// name is its shape as set type, for the bars that stand in for it in a
// lockup (Leo, 2026-12-03: "make them look more real on name view"):
// `words` is how wide each of its words is, in ems of the type it would be
// set in (Inter Medium, measured outside the repo), in order. `over` is
// the same for the small line the file's lockups set over the name of a
// product that belongs to a larger one. A mark's picture is its SVG
// (glyphs.ts). A mark with `frames` has that many iterations in the file,
// the rows of 32px frames beside the sheet (and, for one, the older
// lockups of the second page), oldest first: each is a vector of its own
// in public/work/marks/frames/<id>.json, fetched when the mark is played.
// All of it is cut from the file's exports by a script kept outside the
// repo.

export type Mark = {
  id: string
  /** The name's words: each one's width, in ems. */
  words: Array<number>
  /** The small line over the name, where the lockup has one: its words. */
  over?: Array<number>
  /** How many iterations it can be played back through. */
  frames?: number
}

export const MARKS: Array<Mark> = [
  { id: "m01", words: [2.3, 4.1], frames: 7 },
  { id: "m02", words: [2.3, 4.1, 1, 3.1] },
  { id: "m03", words: [5.8], frames: 4 },
  { id: "m04", words: [2.8] },
  { id: "m05", words: [4.2, 6.3, 6.5, 3] },
  { id: "m06", words: [2.8, 4.2], frames: 5 },
  { id: "m07", words: [5.9] },
  { id: "m08", words: [4.6] },
  { id: "m09", words: [3.6, 4.5, 6.3, 2.9] },
  { id: "m10", words: [4.3, 4.5, 2.1], frames: 4 },
  { id: "m11", words: [4.8], frames: 9 },
  { id: "m12", words: [5.4], frames: 21 },
  { id: "m13", words: [3, 1.3, 4.2, 2.7], frames: 5 },
  { id: "m14", words: [3.6, 1.8], frames: 11 },
  { id: "m15", words: [3.8], frames: 49 },
  { id: "m16", words: [3.6, 3.9, 2.8], frames: 17 },
  { id: "m17", words: [3.6, 4, 2], frames: 11 },
  { id: "m18", words: [5.1], frames: 4 },
  { id: "m19", words: [4.9], frames: 9 },
  { id: "m20", words: [5] },
  { id: "m21", words: [5.1] },
  { id: "m22", words: [1.6], frames: 6 },
  { id: "m23", words: [2.3, 4.1, 2.4, 4.2, 3.3], frames: 4 },
  { id: "m24", words: [6.4], frames: 3 },
  { id: "m25", words: [6.1], frames: 7 },
  { id: "m26", words: [5.6], frames: 3 },
  { id: "m27", words: [5.3, 5.5, 0.7, 5.5, 3.2], frames: 7 },
  { id: "m28", words: [5.5, 6, 4], frames: 12 },
  { id: "m29", words: [3.9], frames: 7 },
  { id: "m30", words: [3.9, 4.5], frames: 4 },
  { id: "m31", words: [2.3, 4.2], frames: 4 },
  { id: "m32", words: [3.9, 3.1, 3.6, 3.5], frames: 31 },
  { id: "m33", words: [2] },
  { id: "m34", words: [4.9], frames: 9 },
  { id: "m35", words: [4.5, 4], over: [1.2, 3.7] },
  { id: "m36", words: [4.9, 6], frames: 35 },
  { id: "m37", words: [3.7], frames: 8 },
  { id: "m38", words: [2.1], frames: 5 },
  { id: "m39", words: [5.8, 2.3, 5.4, 2.8], frames: 20 },
  { id: "m40", words: [5], frames: 30 },
  { id: "m41", words: [5.2, 2.2], frames: 13 },
  { id: "m42", words: [3.4], over: [1.2, 3.7] },
  { id: "m43", words: [1, 3.7, 4], over: [1.2, 3.7] },
  { id: "m44", words: [1.5, 2], over: [1.2, 3.7] },
  { id: "m45", words: [4.7, 3.6], over: [2.3, 4.1], frames: 7 },
  { id: "m46", words: [3.9], frames: 71 },
]
