// /work/marks' data: the family of product logos on the Figma file's main
// sheet (file `xpitdOFBzGRO5K7ELq4cCj`), in the sheet's own order. The
// products are Facebook's internal tools, and their names are not in this
// repo or on the page (Leo, 2026-12-03: "hide the names and say why they
// are hidden"): a mark is known here by its place on the sheet (`m01` to
// `m36`), and `name` is only how long its name is, in three sizes, for
// the bar that stands in for it. A mark's picture is its SVG
// (glyphs.ts). A mark with `frames` has its iterations in the file: the
// rows of 32px frames beside the sheet, each row cut into one strip of
// shapes (public/work/marks/rows/<file>.webp, 64px to a frame, left to
// right as the file has them). A stretch of a strip is [file, frames in
// the strip, the first of this mark's, how many]: some rows hold more than
// one mark. Where a mark has two rows the longer is played first. Both
// are cut by a script kept outside the repo.

export type Mark = {
  id: string
  /** How long the product's name is: 1 short, 2 medium, 3 long. */
  name: 1 | 2 | 3
  frames?: Array<[file: string, of: number, start: number, count: number]>
}

export const MARKS: Array<Mark> = [
  {
    id: "m01",
    name: 2,
    frames: [
      ["r01", 9, 4, 5],
      ["r02", 4, 2, 2],
    ],
  },
  { id: "m02", name: 2 },
  { id: "m03", name: 1, frames: [["r03", 4, 0, 4]] },
  { id: "m04", name: 1 },
  { id: "m05", name: 3 },
  { id: "m06", name: 2, frames: [["r04", 5, 0, 5]] },
  { id: "m07", name: 2 },
  { id: "m08", name: 1 },
  { id: "m09", name: 3 },
  { id: "m10", name: 3, frames: [["r05", 4, 0, 4]] },
  { id: "m11", name: 1, frames: [["r06", 9, 0, 9]] },
  {
    id: "m12",
    name: 1,
    frames: [
      ["r07", 19, 0, 19],
      ["r08", 2, 0, 2],
    ],
  },
  { id: "m13", name: 3, frames: [["r09", 5, 0, 5]] },
  { id: "m14", name: 2, frames: [["r10", 11, 0, 11]] },
  {
    id: "m15",
    name: 1,
    frames: [
      ["r11", 45, 0, 45],
      ["r12", 4, 0, 4],
    ],
  },
  { id: "m16", name: 2, frames: [["r13", 17, 0, 17]] },
  { id: "m17", name: 2, frames: [["r14", 11, 0, 11]] },
  { id: "m18", name: 1, frames: [["r15", 4, 0, 4]] },
  { id: "m19", name: 1, frames: [["r16", 9, 0, 9]] },
  { id: "m20", name: 1 },
  { id: "m21", name: 1 },
  { id: "m22", name: 1, frames: [["r17", 6, 0, 6]] },
  { id: "m23", name: 3, frames: [["r18", 4, 0, 4]] },
  { id: "m24", name: 2, frames: [["r19", 3, 0, 3]] },
  {
    id: "m25",
    name: 2,
    frames: [
      ["r20", 5, 1, 4],
      ["r21", 3, 0, 3],
    ],
  },
  { id: "m26", name: 1, frames: [["r22", 3, 0, 3]] },
  { id: "m27", name: 3, frames: [["r23", 7, 0, 7]] },
  { id: "m28", name: 3, frames: [["r24", 12, 0, 12]] },
  { id: "m29", name: 1, frames: [["r25", 7, 0, 7]] },
  { id: "m30", name: 2, frames: [["r26", 4, 0, 4]] },
  { id: "m31", name: 2, frames: [["r27", 4, 0, 4]] },
  { id: "m32", name: 3, frames: [["r28", 31, 0, 31]] },
  { id: "m33", name: 1 },
  { id: "m34", name: 1, frames: [["r29", 16, 0, 9]] },
  { id: "m35", name: 2 },
  { id: "m36", name: 2, frames: [["r30", 35, 0, 35]] },
]
