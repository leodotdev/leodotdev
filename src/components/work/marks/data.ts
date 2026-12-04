// /work/marks' data: the family of product logos in the Figma file
// (`xpitdOFBzGRO5K7ELq4cCj`). The first 36 are the drawn ones of its main
// sheet, in the sheet's own order; `m37` on are products the sheet does not
// have, whose finished marks are in the lockups on the file's second page
// (Leo, 2026-12-03: "a bunch are missing, check page 2 of figma file").
// The products are Facebook's internal tools, and their names are not in
// this repo or on the page (Leo, 2026-12-03: "hide the names and say why
// they are hidden"): a mark is known here by a number, and its picture is
// its SVG (glyphs.ts). `name` is not the product's name: it is one made
// up to stand in for it, of the same kind and about the same length, set
// beside the mark when the Names switch is on (Leo, 2026-12-03: "can we
// show fake names that are similar"; until then the name was drawn as
// bars). `over` is the small line the file's lockups set over the name of
// a product that belongs to a larger one, made up too. `wrap` is for a
// name too long for one line of its lockup: how wide its block is, in ems
// of its type, for its lines to come out about even (measured in the page, in
// Inter Semibold).
// A mark with `frames` has that many iterations in the file, the rows of
// 32px frames beside the sheet (and, for one, the older lockups of the
// second page), oldest first: each is a vector of its own in
// public/work/marks/frames/<id>.json, fetched when the mark is played.
// The pictures are cut from the file's exports by a script kept outside
// the repo.

export type Mark = {
  id: string
  /** A made-up name that stands in for the product's own. */
  name: string
  /** The small line over the name, where the lockup has one: made up too. */
  over?: string
  /** A name on two lines: its block's width, in ems. */
  wrap?: number
  /** How many iterations it can be played back through. */
  frames?: number
  /** Another direction tried for the product of the mark before it: its
      tile says so, in a small pill. */
  alt?: true
}

export const MARKS: Array<Mark> = [
  { id: "m01", name: "Prime Systems", frames: 7 },
  { id: "m02", name: "Prime Systems UI (PSUI)" },
  { id: "m03", name: "Lunchbox", frames: 4 },
  { id: "m04", name: "fbcrate" },
  { id: "m05", name: "Service Discovery Configuration (SDC)", wrap: 9.8 },
  { id: "m06", name: "Segment Manager", frames: 5 },
  { id: "m07", name: "Allowances" },
  { id: "m08", name: "Beltway" },
  { id: "m09", name: "Service Capacity Measurement (SCM)", wrap: 10.1 },
  { id: "m10", name: "Headroom Calculator (HC)", wrap: 7.5, frames: 4 },
  { id: "m11", name: "Sprocket", frames: 9 },
  { id: "m12", name: "ProbeLab", frames: 21 },
  { id: "m13", name: "Atlas for Services (AFS)", frames: 5 },
  { id: "m14", name: "Event Journal", frames: 11 },
  { id: "m15", name: "Catapult", frames: 49 },
  { id: "m16", name: "Service Cockpit (SCP)", frames: 17 },
  { id: "m17", name: "Service Workshop (SW)", frames: 11 },
  { id: "m18", name: "Gossamer", frames: 4 },
  { id: "m19", name: "Conifer", frames: 9 },
  { id: "m20", name: "Thunderhead", frames: 9 },
  // Three other directions for the same product, each a mark of its own
  // with the iterations that led to it (Leo, 2026-12-03: "each group should
  // get it's own item, not all in 1"). The file has them in rows under
  // m20's, and no lockup: the name beside each is m20's stand-in. Each
  // tile is marked "Alt" (Leo, right after: "i guess it could have a little
  // alternative or alt pill somewhere").
  { id: "m20a", name: "Thunderhead", frames: 6, alt: true },
  { id: "m20b", name: "Thunderhead", frames: 5, alt: true },
  { id: "m20c", name: "Thunderhead", frames: 5, alt: true },
  { id: "m21", name: "Rackburst" },
  { id: "m22", name: "M8", frames: 6 },
  {
    id: "m23",
    name: "Prime Systems Traffic Balancer (PSTB)",
    wrap: 10.7,
    frames: 4,
  },
  { id: "m24", name: "PocketConfig", frames: 3 },
  { id: "m25", name: "Optionator", frames: 7 },
  { id: "m26", name: "TurnStile", frames: 3 },
  {
    id: "m27",
    name: "Fleet Orchestration & Insight (FOI)",
    wrap: 9.3,
    frames: 7,
  },
  {
    id: "m28",
    name: "Numerical Optimization (NumOpt)",
    wrap: 11.2,
    frames: 12,
  },
  { id: "m29", name: "LiveFlags", frames: 7 },
  { id: "m30", name: "Outage Response", frames: 4 },
  { id: "m31", name: "Signal Manager", frames: 4 },
  { id: "m32", name: "Priority Line Service (FPLS)", wrap: 7.2, frames: 31 },
  { id: "m33", name: "ZEN" },
  { id: "m34", name: "Slipstream", frames: 9 },
  { id: "m35", name: "Prediction Platform", over: "FB Scholar" },
  { id: "m36", name: "Engineer Workspace", frames: 35 },
  { id: "m37", name: "Treeline", frames: 8 },
  { id: "m38", name: "FAQ", frames: 5 },
  { id: "m39", name: "Lunchbox User Experience (LUX)", wrap: 8.6, frames: 20 },
  { id: "m40", name: "C.O.C.O.A.", frames: 30 },
  { id: "m41", name: "Mailroom Infra", frames: 13 },
  { id: "m42", name: "Spinner", over: "FB Scholar" },
  { id: "m43", name: "AI Library (Alexandria)", over: "FB Scholar" },
  { id: "m44", name: "ML Depot", over: "FB Scholar" },
  { id: "m45", name: "Customer Basecamp", over: "Prime Systems", frames: 7 },
  { id: "m46", name: "xStudio", frames: 71 },
]
