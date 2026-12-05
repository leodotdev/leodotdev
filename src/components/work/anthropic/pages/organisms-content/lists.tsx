import { useState } from "react"
import { TbArrowRight } from "react-icons/tb"
import { Button } from "@/components/work/anthropic/specimens"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { Resizable } from "@/components/work/claude/resizable"
import { Section, Specimen } from "@/components/work/claude/ui"
import { cn } from "@/lib/utils"
import {
  ART,
  MenuTopicDate,
  SkelHeading,
  SkelText,
  TinyMore,
  stay,
} from "./shared"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import { Pic } from "@/components/work/pic"

// List Item, News Item & Related List: rows of posts and links. They follow
// the file's "List Item Card" (four states), "News Item Large" and "News
// Thumbnail Item" (six styles), and the "Constellation Panel" its Related
// List section shows in an article's margin.

const TITLE = "Preparing for AI’s Economics impact: exploring policy responses"
const SUMMARY =
  "The article title indicates it presents a mathematical framework for understanding transformer circuits, which is a core topic in AI interpretability research focused on understanding the internal mechanisms of neural networks."

/**
 * The file's "List Item Card": a topic and a date over a post's title. Under
 * the pointer the card darkens and an arrow follows the title ("Hover
 * Card"); its more button opens a summary and a button to the post
 * ("Expanded"), and turns into a cross that closes it.
 */
export function ListItem({
  tag = "Research",
  date = "Jan. 01, 2026",
  title = TITLE,
  summary = SUMMARY,
  action = "View research",
  more = true,
  open: shut,
  onOpen,
  className,
}: {
  tag?: string
  date?: string | null
  title?: string
  summary?: string
  action?: string
  /** The file's "Show More Button". */
  more?: boolean
  /** Whether it is open, where its list says (one open at a time). */
  open?: boolean
  onOpen?: () => void
  className?: string
}) {
  const [own, setOwn] = useState(false)
  const open = shut ?? own
  const toggle = onOpen ?? (() => setOwn(!own))
  return (
    <div
      className={cn("ads-list-item", className)}
      data-open={open ? "" : undefined}
    >
      <div className="ads-list-item-head">
        <span>{tag}</span>
        {date && <span>{date}</span>}
        {more && <TinyMore open={open} onClick={toggle} />}
      </div>
      <a className="ads-list-item-title" {...stay}>
        {title}
        <TbArrowRight aria-hidden />
      </a>
      {open && (
        <div className="ads-list-item-summary">
          <p>{summary}</p>
          <div>
            <Button size="small">{action}</Button>
          </div>
        </div>
      )}
    </div>
  )
}

const INDEX = "Economic Index"
const INDEX_TEXT =
  "Claude helps parents tackle the endless list—meal plans, permission slips, homework questions, and logistics—so they can focus on being present instead of just keeping up."

/**
 * The file's "News Item Large": a wide picture beside a post's topic, date,
 * headline, text, and button. `flip` puts the picture on the right. Narrow,
 * the topic and date go above the picture and the rest under it, as the
 * file's mobile variant has them.
 */
export function NewsItem({ flip = false }: { flip?: boolean }) {
  return (
    <article className="ads-news" data-flip={flip ? "" : undefined}>
      <Pic
        className="ads-news-media"
        src={`${ART}/economic-index.webp`}
        alt=""
        width={1020}
        height={575}
      />
      <MenuTopicDate className="ads-news-meta" />
      <div className="ads-news-body">
        <a className="ads-news-title" {...stay}>
          {INDEX}
        </a>
        <p>{INDEX_TEXT}</p>
        <div>
          <Button variant="secondary" size="small">
            Read more
          </Button>
        </div>
      </div>
    </article>
  )
}

const STORY =
  "ServiceNow chooses Claude to power customer apps and increase internal productivity"
const STORY_TEXT =
  "Anthropic's response to the Secretary of War and advice to customers."

/**
 * The file's "News Thumbnail Item", in four of its six styles: "Default"
 * (a square picture at the left), "Default Smaller Thumb", "Image Right"
 * (with a line of text under the headline), and "Text only". Narrow, the
 * two with a picture at either side become the file's "Mobile Image Left"
 * and "Mobile Image Right": the topic and date above, a small picture
 * beside the headline.
 */
export function NewsThumb({
  style = "default",
}: {
  style?: "default" | "smaller" | "right" | "text"
}) {
  const media = style !== "text" && (
    <Pic
      className="ads-thumb-media"
      src={`${ART}/servicenow.webp`}
      alt=""
      width={144}
      height={144}
    />
  )
  return (
    <article className="ads-thumb" data-style={style}>
      {style !== "right" && media}
      <MenuTopicDate className="ads-thumb-meta" />
      <div className="ads-thumb-text">
        <a className="ads-thumb-title" {...stay}>
          {STORY}
        </a>
        {style === "right" && <p>{STORY_TEXT}</p>}
      </div>
      {style === "right" && media}
    </article>
  )
}

// The constellation's seven posts: where each sits, from the diagram's top
// left corner, and its picture.
const NODES = [
  [73.16, 0],
  [21.95, 29.26],
  [0, 82.31],
  [59.44, 74.99],
  [111.57, 47.55],
  [171.93, 42.98],
  [227.71, 21.95],
] as const

/** The posts connected to this one, drawn as a constellation. */
export function Constellation({ className }: { className?: string }) {
  return (
    <div className={cn("ads-constellation", className)} aria-hidden>
      <Pic
        className="ads-constellation-lines ads-art"
        src={`${ART}/constellation-lines.svg`}
        alt=""
      />
      {NODES.map(([x, y], i) => (
        <Pic
          key={i}
          className="ads-constellation-node"
          style={{ left: x, top: y }}
          src={`${ART}/node-${i + 1}.webp`}
          alt=""
        />
      ))}
    </div>
  )
}

/**
 * The file's Related List ("Constellation Panel"): "More on" the article's
 * topic, the constellation of its connections, the first of them as a list
 * item, and a button to see them all.
 */
export function RelatedList({ topic = "Topic name" }: { topic?: string }) {
  return (
    <aside className="ads-related">
      <p className="ads-related-head">
        More on “<span>{topic}</span>”...
      </p>
      <Constellation />
      <div className="ads-related-list">
        <ListItem
          date={null}
          more={false}
          title="The hidden cost of helpfulness: Sycophancy in production models"
        />
        <Button
          variant="tertiary"
          size="small"
          icon="trailing"
          className="w-full"
        >
          {"See all {n} connections"}
        </Button>
      </div>
    </aside>
  )
}

// The cursor rests in the empty middle, then looks over each card: the one
// under it darkens and its title takes the arrow. It opens the second's
// summary, reads it, and closes it with the cross. Its notes are the
// "List Item Card" component's four states and the boards it is drawn on.
const ITEMS = [
  TITLE,
  "How Claude learned to forget: Memory degradation at scale",
  "Can language models detect their own hallucinations?",
]

/**
 * The List Item figure's three items, one of them open at a time and the
 * first open to start with (Leo, 2026-12-04: "big gap on the bottom of this
 * fig"): the figure keeps room for an open item, since the list must not
 * grow as the demo cursor opens one, and with all three shut that room
 * stood empty under them.
 */
function ListItems() {
  const [open, setOpen] = useState(0)
  return (
    <div className="ads-list-items">
      {ITEMS.map((title, i) => (
        <ListItem
          key={title}
          title={title}
          open={open === i}
          onOpen={() => setOpen(open === i ? -1 : i)}
        />
      ))}
    </div>
  )
}

const LIST_DEMO: Array<DemoStep> = [
  {
    on: ".ads-list-items",
    at: [0.5, 1.12],
    idle: true,
    rest: 900,
    note: {
      kind: "direction",
      title: "Idle",
      on: ".ads-list-item:not([data-open])",
      text: "With the team, I chose the card’s colors for four themes and contrast tested the text on each.",
    },
  },
  {
    on: ".ads-list-item",
    nth: 0,
    at: [0.6, 0.62],
    rest: 900,
  },
  { on: ".ads-list-item", nth: 1, at: [0.6, 0.62], rest: 700 },
  {
    on: ".ads-list-item .ads-tiny-more",
    nth: 1,
    click: "open",
    rest: 600,
    note: {
      kind: "concept",
      title: "Expanded",
      on: ".ads-list-item[data-open]",
      text: "I worked through every state, so none was left undrawn.",
    },
  },
  { on: ".ads-list-item-summary", rest: 1600 },
  { on: ".ads-list-item", nth: 2, at: [0.6, 0.62], rest: 900 },
  // (The first opens again, as the figure starts.)
  { on: ".ads-list-item .ads-tiny-more", nth: 0, click: "open", rest: 900 },
]

// It narrows the news items to a tablet's width, where picture and text take
// half each, then until they stack, as on a phone, and lets them out again.
// Its notes are the "News Item Large" component's two properties and its
// three variants.
const NEWS_DEMO: Array<DemoStep> = [
  {
    on: ".ads-news-title",
    nth: 0,
    rest: 800,
  },
  { on: ".cds-resize-grip", nth: 1, drag: 800, rest: 1200 },
  {
    on: ".cds-resize-grip",
    nth: 1,
    drag: 420,
    note: {
      kind: "concept",
      title: "Mobile",
      on: ".ads-news",
      text: "I laid this item out again for small screens.",
    },
  },
  { on: ".ads-news-title", nth: 0, rest: 900 },
  { on: ".cds-resize-grip", nth: 1, drag: 4000 },
]

// Its notes are the six styles of the "News Thumbnail Item".
const THUMB_DEMO: Array<DemoStep> = [
  {
    on: ".ads-thumb-title",
    nth: 0,
    rest: 700,
    note: {
      kind: "concept",
      title: "Six styles",
      on: ".ads-thumbs",
      text: "I standardized the thumbnail styles so a list can mix them and still line up.",
    },
  },
  { on: ".cds-resize-grip", nth: 1, drag: 480 },
  {
    on: ".cds-resize-grip",
    nth: 1,
    drag: 380,
  },
  { on: ".ads-thumb-title", nth: 2, rest: 900 },
  { on: ".cds-resize-grip", nth: 1, drag: 4000 },
]

// Its notes are the "Constellation Panel" component's parts and the boards
// of the file's "Related List" section.
const RELATED_DEMO: Array<DemoStep> = [
  {
    on: ".ads-related .ads-list-item",
    at: [0.6, 0.6],
    rest: 1000,
  },
  { on: ".ads-related .ads-btn", rest: 800 },
  {
    on: ".cds-resize-grip",
    nth: 1,
    drag: 560,
    note: {
      kind: "concept",
      title: "Alternates",
      on: ".ads-related",
      text: "Where one answer was not obvious, I drew alternates for the team to weigh.",
    },
  },
  { on: ".ads-related .ads-list-item", at: [0.6, 0.6], rest: 900 },
  { on: ".cds-resize-grip", nth: 1, drag: 4000 },
]

// The news index, its items picked out in turn (Leo, 2026-12-04: one figure
// in place of three): the large news items, the thumbnails, and the list
// items, where it opens one and another. Then the page is narrowed, where the
// large items' picture and text take half each and then stack, as on a
// phone, and the thumbnails go to one column, and let out again.
const INDEX_DEMO: Array<DemoStep> = [
  { ...NEWS_DEMO[0], spot: ".ads-news" },
  { ...THUMB_DEMO[0], spot: ".ads-thumbs" },
  ...LIST_DEMO.slice(1).map((step) => ({ ...step, spot: ".ads-list-items" })),
  { on: ".cds-resize-grip", nth: 1, drag: 800, rest: 1200 },
  { ...NEWS_DEMO[2], spot: ".ads-news" },
  { on: ".ads-thumb-title", nth: 2, rest: 900, spot: ".ads-thumbs" },
  { on: ".cds-resize-grip", nth: 1, drag: 4000 },
]

export function ListsDoc() {
  return (
    <>
      <Section
        title="News Index"
        caption="Large news items with their picture on either side, thumbnails in six styles, from text only to a picture at the left or right, and list items in four states, Idle, Hover Card, Hover See More, and Expanded, whose more button opens a summary of the post and a button to it."
      >
        <Specimen figure>
          <DemoCursor steps={INDEX_DEMO} className="p-6 md:p-8">
            {/* As tall as the page is wide; narrower, it is longer and
                scrolls inside the figure, as on a phone. */}
            <Resizable
              label="Page width"
              sizes={[["Desktop"], ["Tablet", 959], ["Mobile", 639]]}
              className="h-[2576px] overflow-y-auto"
            >
              <div className="ads-oc-c flex flex-col gap-16 py-8">
                <NewsItem />
                <NewsItem flip />
                <div className="flex flex-col gap-10">
                  <SkelHeading />
                  <div className="ads-oc-c ads-thumbs">
                    <NewsThumb />
                    <NewsThumb style="smaller" />
                    <NewsThumb style="right" />
                    <NewsThumb style="text" />
                  </div>
                </div>
                <div className="flex flex-col items-center gap-10">
                  <SkelHeading />
                  <ListItems />
                </div>
              </div>
            </Resizable>
          </DemoCursor>
        </Specimen>
      </Section>

      <Section
        title="Related List"
        caption="“More on” the article’s topic sits beside its text: the posts it connects to, as a constellation, and the first of them as a list item."
      >
        <Specimen figure>
          <DemoCursor
            steps={RELATED_DEMO}
            spotlight=".ads-related"
            className="p-6 md:p-8"
          >
            <Resizable
              label="Article width"
              sizes={[["Desktop"], ["Mobile", 639]]}
              className="min-h-[600px] overflow-y-auto sm:h-[600px]"
            >
              <div className="ads-oc-c">
                <div className="ads-rel-article">
                  <SkelHeading line={false} />
                  <SkelText count={5} />
                  <SkelText count={4} />
                  <RelatedList />
                  <SkelText count={6} />
                  <SkelText count={4} />
                </div>
              </div>
            </Resizable>
          </DemoCursor>
        </Specimen>
      </Section>
    </>
  )
}
