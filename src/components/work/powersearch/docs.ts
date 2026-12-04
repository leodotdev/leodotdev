// /work/powersearch's tabs after the overview, and their chapters. The
// Typeahead tab has a chapter per spec frame of the Figma file (file
// `XjczIDoqy5kjW8I6vooJA3`, "PowerSearch"; its 1280 by 800 frames, each the
// field over a title and a line), named for what each shows. A chapter's
// line says only what its frame and the frame's notes say. Its figure is in
// figures.tsx.

export type PsDoc = { slug: string; title: string; summary: string }

export const STATES: Array<PsDoc> = [
  {
    slug: "field",
    title: "Search Field",
    summary:
      "Outside a card, the field is a card of its own: raised a step at rest, and flat once it is focused.",
  },
  {
    slug: "resting",
    title: "Resting Typeahead",
    summary:
      "Focusing the field opens the typeahead with suggestions fetched ahead of time: people, groups, and tags in context, and the fields.",
  },
  {
    slug: "loading",
    title: "Loading",
    summary:
      "Results begin after the first keystroke, as shimmering skeletons, and each one renders on its own as it loads, top to bottom.",
  },
  {
    slug: "loaded",
    title: "Loaded",
    summary:
      "What was typed is highlighted wherever it begins a word. A field that matches joins the blended column, and a recent search, a whole search in one, is bold.",
  },
  {
    slug: "operator",
    title: "Field & Operator",
    summary:
      "Choosing a field begins a token, “{Field} {Operator}”, ready for its value, and the columns become that field’s recent values and favorites.",
  },
  {
    slug: "another",
    title: "Another Value",
    summary:
      "A field that takes more than one value stays open after the first: a comma adds another, and a space closes the token.",
  },
  {
    slug: "navigation",
    title: "Navigation",
    summary:
      "Two letters are enough to bring up the one wanted. The arrow keys move through the typeahead while the field keeps its cursor, and Enter adds the value.",
  },
  {
    slug: "tokenized",
    title: "Tokenized",
    summary:
      "Closed, the token is one piece, with a line between its parts under the pointer. The search runs, and Clear is offered.",
  },
  {
    slug: "geodesic",
    title: "Geodesic",
    summary:
      "A later pass in the file, on its page “Geodesify”: a taller field asking to “Power search everything”, the words typed offered first as plain text, and matches highlighted in reverse.",
  },
]

export const TABS: Array<PsDoc & { chapters?: Array<PsDoc> }> = [
  {
    slug: "typeahead",
    title: "Typeahead",
    summary: "The file’s spec frames, each a working state of the search.",
    chapters: STATES,
  },
]
