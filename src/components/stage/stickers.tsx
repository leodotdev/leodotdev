import type { StageProject } from "@/components/stage/types"
import { AuditStrip } from "@/components/work/stickers/audit"
import {
  BulkDoc,
  CatalogDoc,
  DetailsDoc,
  PreviewDoc,
  UploadDoc,
} from "@/components/work/stickers/figures"
import { BeforeBento, RoundsBento } from "@/components/stage/stickers-bento"

// The Stories Sticker Tool as the Stage plays it (Leo, 2026-12-09: "make
// stories sticker tool in this new stage format — keep annotations and
// highlights within the stage for this one"), built while he was away and
// not yet read by him. The docs' own pieces (src/components/work/stickers/):
// the Story Creation team's research deck as one row, his early
// explorations, then a segment to each part of the tool, told as the docs
// tell it, Before (the old tool's screens over the team's findings) and
// After (the working tool, tried by its demo cursor).
//
// Unlike the two design systems, this project keeps its notes (`notes`):
// the cursor stops to tell each one, as a card on the figure inside the
// Stage, and the rest of the tool is shaded round the part it is about.
// It has no themes, so no dots: the Stage is a plain light box for it
// (src/stage-stickers.css).
//
// The paragraphs are a draft, from the tabs' introductions
// (src/components/work/tab-intro.tsx) and the docs' own lines. Of his part
// they say only what those do: a rapid sprint for a team with no designer,
// from that team's research, which he was handed and did not write.

const Deck = () => <AuditStrip bare />

/** A tool part is one preview, the working tool and its demo. The old
    tool's screens are a segment of their own now, Before, straight after
    the research (Leo, 2026-12-10: "after the stickers tool overview, lets
    have all the before shots with annotations"); for a few hours they lay
    over each tool's preview first, as Before and After stops. */
const one = (slug: string, name: string, view: React.ComponentType) => [
  { slug, name, view, plain: true, noted: true },
]

export const STICKERS: StageProject = {
  to: "/work/stickers",
  accent: "stickers",
  scope: "stickers",
  themes: [],
  notes: true,
  facts: [
    ["My Role", ["Product Designer"]],
    ["Company", ["Facebook"]],
    ["Team", ["Story Creation"]],
    ["Year", ["2019"]],
  ],
  segments: [
    {
      slug: "research",
      title: "Stories Sticker Tool",
      caption: "UX research",
      text: [
        "The internal tool Facebook’s teams used to manage every sticker available to people using Facebook and Instagram Stories. In 2019 I was briefly dispatched to the Story Creation team, which had no designer of its own, to redesign it in a rapid design sprint.",
        "This is where the project started: the team’s own UX research into the old tool, which I was handed when I arrived. It audits the six steps it took to deploy one sticker, and says what to build in their place.",
      ],
      parts: [
        {
          slug: "deck",
          name: "Research",
          view: Deck,
          plain: true,
          time: 24000,
        },
      ],
    },
    {
      slug: "before",
      title: "Before",
      caption: "The old tool",
      text: [
        "The old tool, as the team’s research found it: the six steps it took to deploy one sticker, and four findings about the tool as a whole. The screens and the words beside them are the team’s.",
        "Each part of my design answers some of these.",
      ],
      parts: [
        {
          slug: "screens",
          name: "Before",
          view: BeforeBento,
          noted: true,
          plain: true,
          time: 24000,
        },
      ],
    },
    {
      slug: "explorations",
      title: "Explorations",
      caption: "Frames from my design file",
      text: [
        "My early explorations: three panes at once in the first round, then one wide table with a sticker’s details beside it. I gathered feedback on these before designing the rest.",
      ],
      parts: [
        {
          slug: "rounds",
          name: "Explorations",
          view: RoundsBento,
          plain: true,
          time: 20000,
        },
      ],
    },
    {
      slug: "catalog",
      title: "Catalog",
      text: [
        "Finding one sticker in the old tool meant scrolling, or pasting its ID into the browser’s find, and its filters found little.",
        "I designed one list of every sticker, with a search that takes filters, where a row opens to its assets.",
      ],
      parts: one("catalog", "Catalog", CatalogDoc),
    },
    {
      slug: "preview",
      title: "Tray Preview",
      text: [
        "The tray is what people see in the camera, and its order was kept by hand, one index at a time, with a refresh to see each change.",
        "I put the tray beside the list, so a sticker is dragged to its place and seen as it will be.",
      ],
      parts: one("preview", "Tray Preview", PreviewDoc),
    },
    {
      slug: "details",
      title: "Details",
      text: [
        "A gatekeeper or a collection each took a form and a refresh.",
        "I designed one panel for one sticker: its assets, gatekeepers, collections, and activity, changed in place.",
      ],
      parts: one("details", "Details", DetailsDoc),
    },
    {
      slug: "bulk",
      title: "Bulk Edit",
      text: [
        "Most fields in the old tool took one input at a time.",
        "I designed Bulk Edit: select any number of stickers and make one change to all of them.",
      ],
      parts: one("bulk", "Bulk Edit", BulkDoc),
    },
    {
      slug: "upload",
      title: "Upload",
      text: [
        "Uploading was one sticker, then a refresh, then a search for it.",
        "I designed a dialog that takes several stickers at once, each named, labeled, grouped, and put in order before any is added.",
      ],
      parts: one("upload", "Upload", UploadDoc),
    },
  ],
}
