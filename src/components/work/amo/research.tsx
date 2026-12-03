import { createContext, use } from "react"
import { useDriftStrip } from "@/components/work/claude/media"

// /work/amo's research: the pieces of the project's FigJam board, redrawn
// in HTML, CSS, and SVG (`.amor-*` in src/amo.css), set side by side in one
// strip that scrolls sideways, at the top of the overview where the other
// projects have their clips (Leo, 2026-11-23: "research can be in overview
// where the videos would be, all one h section"; it was a tab of chapters
// for an hour). The words on the notes and beside the drawings are the
// board's own, Leo's. The board's "Inspiration" is other people's posts
// about the Contacts app: each is retold here by what it wished for, not in
// its own words, under its author's handle and a link to the post itself.

/**
 * A tile's place in the strip, 1 first: the strip gives each tile its own,
 * since the tiles change places as the strip goes round.
 */
const TileNumber = createContext(0)

const two = (n: number) => String(n).padStart(2, "0")

/**
 * A piece of the board: a tile of the strip, on FigJam's white. Its name
 * follows its number, as a chapter's does in the bar (Leo, 2026-12-02: "for
 * this and Amo, overview H scroll section should be numbered").
 */
function Board({
  name,
  children,
}: {
  name: string
  children: React.ReactNode
}) {
  const n = use(TileNumber)
  return (
    <li className="amor-tile" aria-label={name}>
      <span aria-hidden className="amor-tile-name">
        {two(n)} / {two(TILES.length)}&ensp;{name}
      </span>
      {children}
    </li>
  )
}

// The strip's tiles, in the board's order. "Today" is the Contacts app as
// it is and "Next" is Leo's proposal: one tile holds the pair.
const TILES: Array<{ id: string; n: number; Tile: () => React.ReactNode }> = [
  { id: "notes", Tile: NotesSticky },
  { id: "maps", Tile: AppMaps },
  { id: "degrees", Tile: Degrees },
  { id: "sketch", Tile: Sketch },
  { id: "inspiration", Tile: Wishes },
  { id: "principle", Tile: Principle },
].map((tile, i) => ({ ...tile, n: i + 1 }))

/**
 * The research, in one row as wide as the window, which behaves as the
 * other projects' strips of clips do (`useDriftStrip`; Leo, 2026-11-23): it
 * drifts sideways slowly, takes a touch, a trackpad, or a drag and a throw
 * with the mouse, and is endless both ways. The drift stops under the
 * pointer, so a tile can be read, and its words can be selected: a press
 * on words starts a selection, a press anywhere else grabs the strip.
 */
export function ResearchStrip() {
  const { strip, items } = useDriftStrip(TILES)
  return (
    // (96px under it, before the overview's list of contents: the same on
    // every project. Leo, 2026-12-03: "bump up the gap above all overview
    // ToCs, and make them all the same across projects that have them".)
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
        Research from the project’s FigJam board
      </figcaption>
    </figure>
  )
}

/** "Notes after using my iOS Contacts app". */
function NotesSticky() {
  return (
    <Board name="Notes">
      <div className="amor-sticky">
        <p>Notes after using my iOS Contacts app:</p>
        <ul>
          <li>
            More relevant, recent, fresh info here would be fun
            <ul>
              <li>
                Let people pick the flood of info: s, m, l
                <ul>
                  <li>S = same as today</li>
                  <li>M = last thread</li>
                  <li>L = recent threads</li>
                </ul>
              </li>
            </ul>
          </li>
          <li>
            I wish I could quickly tap and see people close to me, like from
            nuclear/extended fam/friends → to the next degree of connections
            (work) → to the next degree → and so on
            <ul>
              <li>Slider?</li>
            </ul>
          </li>
          <li>
            Search
            <ul>
              <li>
                focus state could show most recent, suggested based on Mail,
                Calendar, Location, etc.
              </li>
              <li>search results should sort by relevancy (most contacted)</li>
              <li>going back to focus search state is nice</li>
            </ul>
          </li>
        </ul>
        <small>Leo</small>
      </div>
    </Board>
  )
}

const TONES = {
  green: "#aff4c6",
  blue: "#bde3ff",
  red: "#ffc7c2",
  orange: "#fcd19c",
  yellow: "#ffe8a3",
  violet: "#e4ccff",
  gray: "#e6e6e6",
}

const APPS: Array<[string, string]> = [
  ["Phone", TONES.green],
  ["Contacts", TONES.blue],
  ["Social", TONES.red],
  ["Productivity", TONES.orange],
  ["Games", TONES.yellow],
  ["System, Etc.", TONES.gray],
]
const CHANNELS: Array<[string, string, boolean]> = [
  ["Calls, Messages", TONES.red, false],
  ["FaceTime", TONES.violet, false],
  ["WhatsApp", TONES.blue, true],
  ["Signal, Telegram", TONES.green, true],
  ["DMs, Threads", TONES.yellow, true],
]

// The map is laid out to the pixel, so its lines can be: the apps' middles
// down the left and the channels' down the right, a row lower, so Contacts
// is level with the calls and messages it already reaches.
const LEFT = [26, 92, 158, 224, 290, 356]
const RIGHT = [92, 158, 224, 290, 356]
const [PHONE, CONTACTS, SOCIAL, WORK, GAMES] = LEFT
const [, FACETIME, WHATSAPP, SIGNAL, DMS] = RIGHT

/**
 * How apps reach people. Its lines are squared off with round corners, each
 * kind in a lane of its own so that none crosses another (Leo, 2026-11-23:
 * "group these and clean these up"; they were loose curves that bundled).
 * Today: Phone and Contacts reach calls, messages, and FaceTime; Social and
 * Productivity keep their own threads; and the three chat apps each keep
 * contacts of their own. Next: Contacts reaches the same as before and the
 * chat apps too ("New"), and the other apps come to it.
 */
function AppMap({ next }: { next?: boolean }) {
  return (
    <div className="amor-map" style={{ marginLeft: next ? 40 : 0 }}>
      <svg aria-hidden>
        {/* Phone, round the top into Calls, Messages. */}
        <path d={`M148 ${PHONE} H294 Q306 ${PHONE} 306 38 V66`} />
        {/* Contacts, straight across, with a branch down to FaceTime. */}
        <path d={`M148 ${CONTACTS} H232`} />
        <path
          d={`M212 ${CONTACTS} V${FACETIME - 10} Q212 ${FACETIME} 222 ${FACETIME} H232`}
        />
        {next ? (
          <>
            {/* New: Contacts reaches the chat apps, down one lane. */}
            <g stroke="#14ae5c">
              <path
                d={`M148 ${CONTACTS + 12} H178 Q190 ${CONTACTS + 12} 190 ${CONTACTS + 24} V${DMS - 12} Q190 ${DMS} 202 ${DMS} H232`}
              />
              <path d={`M190 ${WHATSAPP} H232 M190 ${SIGNAL} H232`} />
            </g>
            {/* The other apps come to Contacts, up one lane on the left. */}
            <g stroke="#0d99ff">
              <path
                d={`M0 ${PHONE} H-12 Q-24 ${PHONE} -24 ${PHONE + 12} V${CONTACTS - 12} Q-24 ${CONTACTS} -12 ${CONTACTS} H-3`}
              />
              <path
                d={`M0 ${GAMES} H-12 Q-24 ${GAMES} -24 ${GAMES - 12} V${CONTACTS + 12} Q-24 ${CONTACTS} -12 ${CONTACTS}`}
              />
              <path d={`M0 ${SOCIAL} H-24 M0 ${WORK} H-24`} />
              <path
                d={`M-11 ${CONTACTS - 7} L-3 ${CONTACTS} L-11 ${CONTACTS + 7}`}
              />
            </g>
            <text x="190" y={CONTACTS - 9} textAnchor="middle">
              Same
            </text>
            <text x="197" y={(FACETIME + WHATSAPP) / 2 + 9}>
              New
            </text>
          </>
        ) : (
          <>
            {/* Social and Productivity, down one lane to their threads. */}
            <path
              d={`M148 ${SOCIAL} H166 Q178 ${SOCIAL} 178 ${SOCIAL + 12} V${DMS - 12} Q178 ${DMS} 190 ${DMS} H232`}
            />
            <path d={`M148 ${WORK} H178`} />
          </>
        )}
        {/* The contacts each chat app keeps for itself. */}
        <path
          strokeDasharray="6 6"
          d={RIGHT.slice(2)
            .map((y) => `M384 ${y} H402`)
            .join(" ")}
        />
      </svg>
      <div>
        {APPS.map(([name, tone]) => (
          <span
            key={name}
            className="amor-node"
            data-hub={(next && name === "Contacts") || undefined}
            style={{ "--amor-tone": tone } as React.CSSProperties}
          >
            {name}
          </span>
        ))}
      </div>
      <div style={{ marginTop: 66 }}>
        {CHANNELS.map(([name, tone, own]) => (
          <span
            key={name}
            className="amor-node"
            data-outline
            style={{ "--amor-tone": tone } as React.CSSProperties}
          >
            {name}
            {own && <em>{next ? "C" : "Contacts"}</em>}
          </span>
        ))}
      </div>
    </div>
  )
}

/**
 * Today and Next as one tile, side by side: the Contacts app as it is, and
 * Leo's proposal, each under its name.
 */
function AppMaps() {
  return (
    <Board name="Today & Next">
      <div className="amor-maps">
        <figure>
          <figcaption>
            <b>Today</b>
            The current Contacts app
          </figcaption>
          <AppMap />
        </figure>
        <span aria-hidden className="amor-maps-to">
          →
        </span>
        <figure>
          <figcaption>
            <b>Next</b>
            My proposal
          </figcaption>
          <AppMap next />
        </figure>
      </div>
    </Board>
  )
}

// People as bubbles: where each sits in its box, and how large (percent).
const BUBBLES: Array<Array<[x: number, y: number, d: number]>> = [
  [
    [2, 4, 26],
    [36, 2, 17],
    [62, 0, 9],
    [78, 2, 26],
    [22, 24, 26],
    [54, 18, 17],
    [10, 44, 9],
    [44, 58, 9],
    [70, 34, 26],
  ],
  [
    [4, 2, 17],
    [26, 12, 9],
    [40, 2, 9],
    [82, 2, 17],
    [30, 26, 17],
    [58, 26, 9],
    [8, 44, 9],
    [90, 34, 9],
  ],
  [
    [0, 20, 9],
    [8, 16, 17],
    [30, 16, 9],
    [60, 16, 9],
    [72, 6, 9],
    [64, 50, 9],
    [78, 50, 9],
    [90, 16, 9],
  ],
]
const RINGS: Array<
  [tone: string, height: number, left: string, right: string]
> = [
  [
    "#fcd19c",
    190,
    "degrees: close, fam and friends…",
    "people have gravity, matter",
  ],
  [
    "#ffc7c2",
    128,
    "…friends and work…",
    "they should also orbit each other based upon affiliation",
  ],
  [
    "#bde3ff",
    64,
    "…work and services, businesses, etc…",
    "size = amount contacted? amount profile visited?",
  ],
]

/** Degrees: the sketch of rings round the phone, and its wireframe. */
function Degrees() {
  return (
    <Board name="Degrees">
      <svg
        className="amor-sketch"
        width="286"
        height="340"
        viewBox="0 -4 286 340"
        role="img"
        aria-label="A sketch: three rings spreading out from a phone full of people."
      >
        {/* The rings, traced from the board's picture (a point every 15
            degrees round each): drawn by hand, so none is round, and the
            two inner ones have a short stroke where the pen overran its
            start. */}
        <path d="M279.7 137.7C278.6 149.2 276.1 161 272.2 171.5C268.2 182 262.4 192.2 255.8 200.9C249.3 209.7 241.3 217.8 232.8 224.2C224.4 230.5 214.5 235.2 205 239.1C195.5 243 185.6 245.7 175.8 247.4C166 249.1 156 249.9 146.3 249.5C136.6 249.1 127.3 247 117.6 245.1C107.9 243.2 97.8 241.7 88.4 238C79 234.3 69.4 229.3 61 223C52.6 216.8 44.1 209.2 37.8 200.5C31.5 191.8 26.2 181.3 23.1 170.8C20 160.3 18.8 148.6 19.2 137.7C19.5 126.8 21.8 115.5 25.4 105.3C28.9 95.1 34.4 85.4 40.3 76.5C46.2 67.6 53.2 59.6 60.6 51.9C67.9 44.2 75.7 37 84.5 30.5C93.2 24 102.7 17.8 113 13C123.3 8.3 134.8 3.6 146.3 2C157.9 0.3 170.6 1 182.5 3.1C194.3 5.3 206.5 9.4 217.2 15.1C227.9 20.8 238.2 28.6 246.6 37.4C255 46.2 262.2 57 267.6 67.8C272.9 78.6 276.8 90.6 278.8 102.3C280.9 113.9 280.9 126.2 279.7 137.7Z" />
        <path d="M231.7 137.7C231.5 145.1 230.8 152.9 228.5 159.8C226.2 166.7 222.2 173.4 217.9 179.1C213.6 184.8 208.3 189.9 202.7 194C197.1 198.2 190.6 201.1 184.5 203.9C178.4 206.8 172.5 209.6 166.1 211.3C159.8 212.9 153 213.6 146.3 213.8C139.7 214 133 213.7 126.3 212.4C119.7 211.2 112.8 209.3 106.6 206.5C100.3 203.6 94.2 199.7 88.8 195.2C83.5 190.7 78.3 185.3 74.4 179.3C70.4 173.4 67 166.5 65.2 159.5C63.3 152.6 62.7 144.9 63.1 137.7C63.5 130.5 65.2 123.1 67.7 116.5C70.2 109.9 74.1 103.8 78 98.1C82 92.5 86.6 87.6 91.4 82.7C96.1 77.8 101 73.1 106.6 68.7C112.1 64.3 117.9 60.2 124.5 56.5C131.1 52.8 138.5 48.7 146.3 46.6C154.2 44.5 163.3 43 171.4 44.1C179.5 45.2 188.4 48.6 195.1 53.3C201.9 58 207.3 65.4 211.9 72.1C216.5 78.8 219.8 86.3 222.7 93.5C225.7 100.7 228.1 108 229.6 115.4C231.1 122.7 231.9 130.3 231.7 137.7ZM174.9 41.5C176.6 42.2 181.6 44.1 185 45.7C188.4 47.3 193.4 50.1 195.1 51" />
        <path d="M201.1 137.7C201.4 142.4 200.7 147.4 199.5 151.9C198.2 156.5 196.1 160.9 193.5 164.8C190.9 168.7 187.5 172.3 184.1 175.4C180.6 178.5 176.8 181.2 172.8 183.5C168.8 185.7 164.3 187.4 159.9 188.8C155.5 190.1 151 191.1 146.3 191.5C141.7 191.9 136.8 191.8 132.1 191.1C127.3 190.3 122.3 189.2 117.8 187.1C113.4 185.1 108.9 182.1 105.4 178.6C101.9 175.2 98.8 170.8 96.7 166.4C94.5 162 93 157 92.3 152.2C91.6 147.4 91.9 142.3 92.5 137.7C93.2 133.1 94.4 128.5 96.2 124.3C98 120.2 100.7 116.4 103.3 112.8C105.9 109.3 108.7 106.1 111.8 103.2C115 100.3 118.4 97.9 122 95.6C125.6 93.3 129.4 91.3 133.5 89.6C137.5 87.9 142 85.6 146.3 85.5C150.7 85.3 155.4 87.1 159.5 88.7C163.6 90.3 167.3 92.6 171 94.9C174.6 97.2 178.2 99.6 181.5 102.5C184.8 105.4 188.1 108.6 190.7 112.2C193.4 115.7 195.9 119.6 197.6 123.9C199.4 128.1 200.8 133 201.1 137.7ZM133 85.7C135.2 85.6 142.1 85.2 146.3 85C150.6 84.8 156.5 84.4 158.5 84.3" />
        <path d="M112 334V124c0-8 4-10 12-10h44c8 0 12 2 12 10v210" />
        <path d="M112 132h68" />
        {/* The people, in the three bands the rings cut the phone into:
            where the board has them, in three sizes and a dot. */}
        {[
          [121.3, 162.3, 3.5],
          [148.6, 162.8, 4.5],
          [170.5, 161.8, 3.5],
          [132.8, 172.2, 6],
          [161.8, 171, 4.5],
          [149.8, 179.1, 4.5],
          [119.9, 180.5, 3.5],
          [123.8, 199.1, 4.5],
          [137.8, 200.2, 4.5],
          [152.6, 198.6, 4.5],
          [166.8, 201.4, 4.5],
          [147, 207.8, 3.5],
          [139.2, 225.1, 6],
          [156.7, 225.8, 4.5],
          [124.5, 232.2, 4.5],
        ].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} strokeWidth="2.5" />
        ))}
        {[
          [171.6, 172.7, 2],
          [161.3, 182.3, 2],
          [137.6, 184.8, 2],
          [127.5, 184.8, 2],
          [130.7, 207.4, 2],
          [171.2, 192.2, 2],
          [161.3, 242.8, 2],
        ].map(([x, y, r]) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r={r}
            fill="#1e1e1e"
            stroke="none"
          />
        ))}
        <g className="amor-ink" strokeWidth="3">
          {/* The board's arrows: a pair in each band, beside the phone and
              pointing out from it, the first up along its side, the last
              almost level. Drawn as the list sketch's are, a bowed line
              and an open head. */}
          <path d="M106.1 167.6Q102.2 166 101.7 156.1M185.9 159.1Q189.6 154.9 191 146.9M103.1 191.5Q95.7 189 89.8 181.4M186.6 189.4Q195.1 184.4 200.4 177.9M100.3 223.9Q91.6 222.6 83.8 218.9M187.3 223.9Q195.8 223 203.8 218.2M98.3 161L101.7 156.1L105.6 160.7M186.5 150.9L191 146.9L193.8 152.2M89.8 187.4L89.8 181.4L95.6 182.8M194.5 179.3L200.4 177.9L200.2 183.9M86.5 224.2L83.8 218.9L89.6 217.6M197.9 217.5L203.8 218.2L201.7 223.8" />
        </g>
      </svg>

      <div className="amor-wire">
        <div className="amor-labels amor-ink text-end">
          <span style={{ height: 64 }} />
          {RINGS.map(([, height, left]) => (
            <span key={left} className="justify-end" style={{ height }}>
              {left}
            </span>
          ))}
          <span className="justify-end" style={{ height: 44 }}>
            …misc…
          </span>
          <span className="justify-end" style={{ height: 40 }}>
            search
          </span>
        </div>
        <div className="amor-wire-phone">
          <div
            className="amor-box flex items-center gap-3 px-2"
            style={
              { "--amor-tone": "#ffe8a3", height: 52 } as React.CSSProperties
            }
          >
            <i className="!static h-8 w-8" />
            Me
          </div>
          {RINGS.map(([tone, height], r) => (
            <div
              key={tone}
              className="amor-box"
              style={{ "--amor-tone": tone, height } as React.CSSProperties}
            >
              {BUBBLES[r].map(([x, y, d]) => (
                <i
                  key={`${x}-${y}`}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    width: `${d}%`,
                    aspectRatio: "1",
                  }}
                />
              ))}
            </div>
          ))}
          <div
            className="amor-box border-0"
            style={
              { "--amor-tone": "#b3b3b3", height: 32 } as React.CSSProperties
            }
          >
            {[6, 24, 40, 54, 30, 48].map((x, i) => (
              <i
                key={i}
                style={{
                  left: `${x}%`,
                  top: i > 3 ? 16 : 0,
                  width: 14,
                  height: 14,
                }}
              />
            ))}
          </div>
          <div className="h-7 bg-[#e6e6e6]" />
        </div>
        <div className="amor-labels amor-ink">
          <span style={{ height: 64 }} />
          {RINGS.map(([, height, , right]) => (
            <span key={right} style={{ height }}>
              {right}
            </span>
          ))}
          <span style={{ height: 44 }} />
          <span style={{ height: 40 }} />
        </div>
      </div>
    </Board>
  )
}

/** A scribbled line of writing: `n` humps from a point. */
const squiggle = (x: number, y: number, n = 4) =>
  `M${x} ${y}${"q5 -12 9 0t9 0".repeat(n)}`

/** The first sketch of the list, with the board's notes round it. */
function Sketch() {
  return (
    <Board name="Sketch">
      <svg
        className="amor-sketch"
        width="860"
        viewBox="0 0 900 470"
        role="img"
        aria-label="A sketch of the contacts list: a search field, a slider of degrees, contacts with their recent cards, and notes on each part."
      >
        {/* The phone. */}
        <path d="M262 28h204M258 24v390M470 24v390M256 52h216M256 414h216" />
        <path d="M446 62v22M435 73h22" />
        <text
          x="276"
          y="118"
          style={{ fill: "#1e1e1e", font: "700 34px var(--font-sans)" }}
        >
          Contacts
        </text>
        <path d="M278 134c60-4 110-2 156-2 8 0 8 22 0 22-48 2-104 4-156 2-8 0-8-22 0-22Z" />
        <circle cx="290" cy="145" r="4" />
        <circle cx="454" cy="143" r="9" />
        <path d="M449 141h10M449 146h10" strokeWidth="2.5" />
        {/* The slider of degrees. */}
        <path d="M286 182h64M394 180h60" />
        <circle cx="286" cy="182" r="5" fill="#1e1e1e" />
        <circle cx="424" cy="180" r="6" fill="#1e1e1e" />
        {/* A contact with cards. */}
        <circle cx="296" cy="226" r="16" />
        <circle cx="296" cy="221" r="5" />
        <path d="M286 236c4-8 16-8 20 0" />
        <path d={squiggle(324, 222)} />
        <path d="M324 236h30" />
        <path
          d="M416 212h8v8h-8zM434 212h8v8h-8zM452 212h8v8h-8z"
          strokeWidth="3"
        />
        <path d="M318 252h40v36h-40zM372 250l34-4 2 38-34 2zM418 250h52M418 250v36h52" />
        <path d="M380 262h18M380 270h18M380 278h12" strokeWidth="2.5" />
        <circle cx="456" cy="260" r="5" />
        <path d="M422 284l18-18 12 10 18-14" />
        <path d="M288 314c60-2 120-4 180-6" />
        {/* A plain contact. */}
        <circle cx="300" cy="344" r="14" />
        <circle cx="300" cy="340" r="4" />
        <path d="M292 353c3-6 13-6 16 0" />
        <path d={squiggle(322, 336, 3)} />
        <path d="M322 350h14M444 330h8v8h-8z" />
        <path d="M290 372c60-2 124-6 180-10" />
        {/* The next, cut off. */}
        <path d="M286 414c0-22 34-22 36 0" />
        <circle cx="304" cy="406" r="4" />
        <path d={squiggle(330, 392)} />
        <path d="M420 386h8v8h-8zM446 386h8v8h-8z" />

        {/* The notes. */}
        <g className="amor-ink" strokeWidth="3">
          <path d="M482 72c50 0 50-58 96-58M568 6l12 8-12 8" />
          <path d="M478 124c16-14 28-20 40-22M508 96l12 6-8 10" />
          <path d="M484 172c30-14 46-22 64-26M538 140l12 6-8 10" />
          <path d="M480 212c26-8 44-12 64-14M534 192l12 6-8 10" />
          <path d="M486 258h30M508 250l10 8-10 8" />
          <path d="M482 330c56 0 50 86 100 86M572 408l12 8-12 8" />
          <path d="M244 180h-22M232 172l-10 8 10 8" />
        </g>
        <text x="596" y="20">
          new…
        </text>
        <text x="532" y="104">
          filter
        </text>
        <text x="562" y="150">
          views: list, card, feed?
        </text>
        <text x="560" y="200">
          most used
        </text>
        <text x="532" y="264">
          scroll?
          <tspan x="560" dy="28">
            (no… should only be
          </tspan>
          <tspan x="574" dy="26">
            1 item @ this level)
          </tspan>
        </text>
        <text x="600" y="412">
          some contacts are plain, meaning
          <tspan x="600" dy="26">
            maybe only 1 suggested action, no
          </tspan>
          <tspan x="600" dy="26">
            recent threads, no integrations per se
          </tspan>
        </text>
        <text x="210" y="160" textAnchor="end">
          degrees of
          <tspan x="210" dy="26">
            separation
          </tspan>
          <tspan x="210" dy="38">
            default: All
          </tspan>
        </text>
      </svg>
    </Board>
  )
}

// What people asked of the Contacts app, in the posts the board collects
// (Leo sent their addresses on 2026-12-01: "can we update these to their
// real posts"; until then the cards named nobody). Each card is the post's
// wish retold, with its author's handle, its year, and a link to it, in the
// order he listed them. The posts' own words are theirs and are not copied
// here. Two can no longer be read: one account is suspended and the other
// has made its posts private, so those two cards name nobody and link
// nowhere, and which of the two is which is a guess.
const POSTS: Array<{ wish: string; by?: string; id?: string; year?: number }> =
  [
    {
      wish: "Messages organized so that texting back, and keeping up relationships, comes easier.",
      by: "jimmykwonx",
      id: "1729909577578152258",
      year: 2023,
    },
    {
      wish: "Apps that stop taking a phone's contacts for a list of friends.",
      by: "mollymorphic",
      id: "1110972851165773825",
      year: 2019,
    },
    {
      wish: "An easy note on a contact: how, where, and when you met.",
      by: "mayli",
      id: "1411576988175720456",
      year: 2021,
    },
    { wish: "Making a contact by pasting in all of its details at once." },
    {
      wish: "A list of the numbers saved most recently.",
      by: "iam_olet",
      id: "1475087888459223040",
      year: 2021,
    },
    {
      wish: "Apple starting over on how contacts work, on iOS and the Mac.",
      by: "surfinsev",
      id: "1401544995509788680",
      year: 2021,
    },
    {
      wish: "Contacts sorted by when each was last used, for clearing out the old ones.",
      by: "RainnLaurenPolo",
      id: "1395234210143772677",
      year: 2021,
    },
    {
      wish: "Calls and messages only from people already saved as contacts.",
      by: "EtoileLoba",
      id: "1143537268545732608",
      year: 2019,
    },
    { wish: "Profile pictures in the list itself." },
    {
      wish: "Links from a contact to every messaging app they are on.",
      by: "juhani",
      id: "1544394997448990723",
      year: 2022,
    },
  ]

/** Inspiration: what people wished the Contacts app did. */
function Wishes() {
  return (
    <Board name="Inspiration">
      <div className="amor-wishes">
        {POSTS.map(({ wish, by, id, year }) => (
          <div key={wish} className="amor-wish">
            {wish}
            {by && id ? (
              <small>
                <a
                  href={`https://x.com/${by}/status/${id}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  @{by}
                </a>
                , {year}
              </small>
            ) : (
              <small>A post that is no longer public</small>
            )}
          </div>
        ))}
      </div>
    </Board>
  )
}

/** The principle: "Follow Apple's HIG." */
function Principle() {
  return (
    <Board name="Principle">
      <div className="amor-sticky" data-tone="yellow">
        <p>Follow Apple’s HIG.</p>
        <p>
          Instead of new interface everyone has to learn and remember nuances
          and quirks, completely lean into iOS.
        </p>
        <p style={{ margin: 0 }}>Make it the new native iOS Contacts app.</p>
        <small>Leo</small>
      </div>
    </Board>
  )
}
