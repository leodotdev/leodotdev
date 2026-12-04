import { createContext, use } from "react"
import { TbArrowRight } from "react-icons/tb"
import { useDriftStrip } from "@/components/work/claude/media"

// /work/goldsky's research, on its overview, in a strip that scrolls
// sideways as the other projects' do (Leo, 2026-12-04: "research should be
// part h scroll overview for goldsky"). Its tiles are the pieces of his
// FigJam board (the PDF he sent with the file) redrawn in HTML and CSS, as
// /work/amo's are (Leo, the same day: "goldsky overview hscroll should be
// html like amo overview hscroll"; for a few hours they were pictures cut
// from the PDF): his notes, then each state he wireframed, a tile to a
// wireframe, the first of each under its notes. The notes' words are the
// board's own, his; the wireframes are drawn at about 57% of the board's
// size, all at one scale (`.gsr-*` and `.gsw-*` in src/goldsky.css), on the
// tiles of /work/amo's strip (`.amor-*` in src/amo.css).

/**
 * A tile's place in the strip, 1 first: the strip gives each tile its own,
 * since the tiles change places as the strip goes round.
 */
const TileNumber = createContext(0)

const two = (n: number) => String(n).padStart(2, "0")

/**
 * A piece of the board on FigJam's white, its number and name in its
 * corner, as on /work/amo's strip. With notes, the notes sit over the
 * wireframe, as on the board.
 */
function Board({
  name,
  notes,
  children,
}: {
  name: string
  notes?: React.ReactNode
  children?: React.ReactNode
}) {
  const n = use(TileNumber)
  return (
    <li className="amor-tile gsr-tile" aria-label={name}>
      <span aria-hidden className="amor-tile-name">
        {two(n)} / {two(TILES.length)}&ensp;{name}
      </span>
      {notes}
      {children}
    </li>
  )
}

/** A note of the board's: its heading, then its points. */
function Notes({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="gsr-notes">
      <p>{title}</p>
      <ul>{children}</ul>
    </div>
  )
}

/* The wireframes' parts. */

function Frame({
  label,
  first = "Search",
  high,
  children,
}: {
  /** What it shows, for a screen reader. */
  label: string
  /** The navigation's first tab. */
  first?: string
  /** Its height on the board, at this scale. */
  high: number
  children: React.ReactNode
}) {
  return (
    <div
      className="gsw"
      role="img"
      aria-label={label}
      style={{ minHeight: high }}
    >
      <div className="gsw-nav">
        <span className="gsw-box">G</span>
        <span className="gsw-tabs">
          {[first, "Products", "Docs", "Pricing"].map((tab, i) => (
            <span key={tab} className="gsw-box" data-on={i ? undefined : ""}>
              {tab}
            </span>
          ))}
        </span>
        <span className="gsw-box">Dash</span>
      </div>
      <div className="gsw-body">{children}</div>
    </div>
  )
}

function Field({ value, focus }: { value?: string; focus?: boolean }) {
  return (
    <div className="gsw-field" data-focus={focus ? "" : undefined}>
      {value ?? "Search by Address or Domain"}
    </div>
  )
}

function Metric() {
  return (
    <div className="gsw-metric">
      <b>999k</b>
      <small>Metric</small>
    </div>
  )
}

function Metrics() {
  return (
    <div className="gsw-metrics">
      <Metric />
      <Metric />
      <Metric />
    </div>
  )
}

function Row({ label }: { label: string }) {
  return (
    <div className="gsw-row">
      <span>{label}</span>
      <span className="gsw-stat">
        <b>99k</b>
        <small>Metric</small>
      </span>
      <TbArrowRight aria-hidden />
    </div>
  )
}

function Label({ children }: { children: string }) {
  return <div className="gsw-label">{children}</div>
}

/** The address typed so far, and the match the dropdown finds for it. */
const TYPED = "0xd8da6bf26964af9d7eed"

function Match() {
  return (
    <div className="gsw-match">
      <span>
        <span className="gsw-hash">
          <u>{TYPED}</u>9e03e…
        </span>
        vitalik.eth
      </span>
      <TbArrowRight aria-hidden />
    </div>
  )
}

function Table({ name }: { name: string }) {
  return (
    <div className="gsw-card">
      <div className="gsw-card-head">
        <span>{name}</span>
        <small>
          View all <TbArrowRight aria-hidden />
        </small>
      </div>
      <div className="gsw-table" data-head="">
        <span>Token</span>
        <span>Price</span>
        <span>Bal</span>
        <span>Value</span>
      </div>
      <div className="gsw-table">
        <span>ETH</span>
        <span>$3,500</span>
        <span>2</span>
        <span>$7,000</span>
      </div>
      <div className="gsw-table">
        <span>WETH</span>
        <span>$3,250</span>
        <span>88</span>
        <span>$286,000</span>
      </div>
    </div>
  )
}

/* The tiles, in the board's order. */

/** His notes before he drew anything. */
function NotesTile() {
  return (
    <Board name="Notes">
      <div className="gsr-notes" data-long="">
        <p>Notes</p>
        <ul>
          <li>make it in GS style</li>
          <li>in-app doesn’t make quite sense</li>
          <li>maybe more public, on the website side of things</li>
          <li>
            similar flows
            <ul>
              <li>Etherscan</li>
              <li>Ethplorer</li>
              <li>Dora</li>
              <li>Blockscout</li>
              <li>Blockchair</li>
              <li>Zapper.xyz</li>
            </ul>
          </li>
          <li>
            need to understand how people experience searching a network
            <ul>
              <li>Google is obvious</li>
              <li>
                iOS search is smooth, shows decent relevant/contextual results
                pre-search
              </li>
            </ul>
          </li>
          <li data-gap="">bookmarks/saved/favorites/pinned/ collections?</li>
          <li data-gap="">
            fonts
            <ul>
              <li>Akkurat Mono</li>
              <li>Inter</li>
              <li>Acid Grotesk</li>
            </ul>
          </li>
          <li>
            nice to have: light <em>and</em> dark themes
          </li>
        </ul>
      </div>
    </Board>
  )
}

function Idle() {
  return (
    <Board
      name="Idle State"
      notes={
        <Notes title="Idle State">
          <li>
            bento of metrics?
            <ul>
              <li>may take away from search</li>
            </ul>
          </li>
          <li>recent searches and/or trending?</li>
          <li>
            market charts, heatmaps, activity?
            <ul>
              <li>top gainers/losers, volume, market cap</li>
            </ul>
          </li>
          <li>maybe a mix?</li>
          <li>
            or maybe none until focus?
            <ul>
              <li>keep it flat like Google or Dora</li>
            </ul>
          </li>
        </Notes>
      }
    >
      <Frame label="The field above six metrics, in two rows" high={314}>
        <Field />
        <div className="gsw-bento">
          {[0, 1].map((row) => (
            <div key={row} className="gsw-bento-row">
              <Metric />
              <i />
              <Metric />
              <i />
              <Metric />
            </div>
          ))}
        </div>
      </Frame>
    </Board>
  )
}

function IdleRecent() {
  return (
    <Board name="Recent & Trending">
      <Frame
        label="The field over recent addresses and domains, and a trending domain"
        high={397}
      >
        <Field />
        <div className="gsw-list">
          <Label>Recent</Label>
          <Row label="Address" />
          <Row label="Domain" />
          <Label>Trending</Label>
          <Row label="Domain" />
        </div>
      </Frame>
    </Board>
  )
}

/** The activity grid's squares: 2 a strong blue, 1 a pale one, 0 none. */
const ACTIVITY = [
  [1, 2, 0, 2, 2, 1, 2, 2, 2, 2],
  [2, 1, 1, 2, 0, 2, 2, 2, 1, 1],
  [1, 1, 2, 0, 2, 2, 1, 2],
]

function IdleCharts() {
  return (
    <Board name="Charts & Activity">
      <Frame
        label="The field over a chart, a heatmap of markets, and a grid of activity"
        high={395}
      >
        <Field />
        <div className="gsw-charts">
          <div className="gsw-chart">
            Chart
            <svg viewBox="0 0 141 110" aria-hidden>
              <polyline
                stroke="#f4643a"
                points="16,69 22,67 32,66 40,64 50,62 60,60 70,59 80,58 90,56 98,54 106,52 112,51 118,49 124,46"
              />
              <polyline
                stroke="#3d9df5"
                points="17,91 23,86 30,84 38,82 46,78 54,76 60,72 66,64 74,61 82,61 88,58 94,52 100,48 106,46 112,40 118,36 124,31"
              />
            </svg>
          </div>
          <div className="gsw-heat" data-at="markets">
            Markets
          </div>
          <div className="gsw-heat" data-at="pink" />
          <div className="gsw-heat" data-at="mint" />
          <div className="gsw-heat" data-at="salmon" />
          <div className="gsw-heat" data-at="up" />
          <div className="gsw-heat" data-at="down" />
        </div>
        <div className="gsw-activity">
          <Label>Activity</Label>
          {ACTIVITY.map((row, r) => (
            <div key={r} className="gsw-squares">
              {row.map((level, i) => (
                <i key={i} data-level={level} />
              ))}
            </div>
          ))}
        </div>
      </Frame>
    </Board>
  )
}

function IdleFlat() {
  return (
    <Board name="Flat">
      <Frame label="The logo over the field and nothing else" high={311}>
        <div className="gsw-logo">G</div>
        <Field />
      </Frame>
    </Board>
  )
}

function Focus() {
  return (
    <Board
      name="Focus State"
      notes={
        <Notes title="Focus State">
          <li>recent and/or trending?</li>
          <li>contextual mix</li>
        </Notes>
      }
    >
      <Frame
        label="The focused field with recent and trending addresses in its dropdown"
        high={347}
      >
        <Field focus />
        <div className="gsw-drop">
          <Label>Recent</Label>
          <Row label="Address" />
          <Row label="Domain" />
          <Row label="Address" />
          <Label>Trending</Label>
          <Row label="Address" />
        </div>
      </Frame>
    </Board>
  )
}

function FocusMetrics() {
  return (
    <Board name="With Metrics">
      <Frame
        label="The focused field’s dropdown with recent and trending addresses over three metrics"
        high={472}
      >
        <Field focus />
        <div className="gsw-drop">
          <Label>Recent</Label>
          <Row label="Address" />
          <Row label="Domain" />
          <Label>Trending</Label>
          <Row label="Address" />
          <Row label="Address" />
          <div className="gsw-drop-metrics">
            <Metrics />
          </div>
        </div>
      </Frame>
    </Board>
  )
}

function Partial() {
  return (
    <Board
      name="Partial Results State"
      notes={
        <Notes title="Partial Results State">
          <li>group ENS domain, if applicable</li>
          <li>highlight match</li>
          <li>how fuzzy?</li>
          <li>if match, maybe start showing rich details already?</li>
        </Notes>
      }
    >
      <Frame
        label="An address typed into the field, and vitalik.eth matched under it"
        high={347}
      >
        <Field focus value={TYPED} />
        <div className="gsw-drop">
          <Match />
        </div>
      </Frame>
    </Board>
  )
}

function PartialRich() {
  return (
    <Board name="Rich Details">
      <Frame
        label="The matched address showing three metrics already, under the field"
        high={348}
      >
        <Field focus value={TYPED} />
        <div className="gsw-drop">
          <Match />
          <div className="gsw-drop-metrics">
            <Metrics />
          </div>
        </div>
      </Frame>
    </Board>
  )
}

function Address() {
  return (
    <Board
      name="Address/Domain Page"
      notes={
        <Notes title="Address/Domain Page">
          <li>“explore” instead of “search”?</li>
          <li>overview = top balances, recent activity</li>
        </Notes>
      }
    >
      <Frame
        label="A domain’s page, with Overview, Portfolio, and Activity tabs, and its wallet and recent tables"
        first="Explore"
        high={490}
      >
        <Field />
        <div className="gsw-page">
          <div className="gsw-who">
            <i />
            <span>
              domain.eth
              <small>0xd8da6bf26964af9d7eed9e03e53415d37a…</small>
            </span>
          </div>
          <div className="gsw-page-tabs">
            <u>Overview</u>
            <span>Portfolio</span>
            <span>Activity</span>
          </div>
          <Table name="Wallet" />
          <Table name="Recent" />
        </div>
      </Frame>
    </Board>
  )
}

const TILES: Array<{ id: string; n: number; Tile: () => React.ReactNode }> = [
  { id: "notes", Tile: NotesTile },
  { id: "idle", Tile: Idle },
  { id: "idle-recent", Tile: IdleRecent },
  { id: "idle-charts", Tile: IdleCharts },
  { id: "idle-flat", Tile: IdleFlat },
  { id: "focus", Tile: Focus },
  { id: "focus-metrics", Tile: FocusMetrics },
  { id: "partial", Tile: Partial },
  { id: "partial-rich", Tile: PartialRich },
  { id: "address", Tile: Address },
].map((tile, i) => ({ ...tile, n: i + 1 }))

/**
 * Leo's board, in one row as wide as the window that drifts and can be
 * dragged and thrown (`useDriftStrip`), and holds still under the pointer,
 * where its words can be selected, as /work/amo's does.
 */
export function ResearchStrip() {
  const { strip, items } = useDriftStrip(TILES)
  return (
    // (96px under it, before the list of contents, as on every overview.)
    <figure className="mb-24 flex flex-col gap-3">
      <ul
        ref={strip}
        aria-label="Research"
        tabIndex={0}
        // (No `select-none`: its words can be selected, and a press on them
        // is not a grab.)
        className="amor-strip bleed scrollbar-hide flex cursor-grab gap-3 overflow-x-auto data-[dragging]:cursor-grabbing data-[dragging]:select-none"
      >
        {items.map(({ id, n, Tile }) => (
          <TileNumber key={id} value={n}>
            <Tile />
          </TileNumber>
        ))}
      </ul>
      <figcaption className="text-xs text-muted-foreground">
        My research for the exercise: notes on where an explorer belongs, then
        wireframes of each state
      </figcaption>
    </figure>
  )
}
