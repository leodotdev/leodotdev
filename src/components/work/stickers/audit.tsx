import { TbHeart, TbHeartBroken } from "react-icons/tb"
import { useDriftStrip } from "@/components/work/claude/media"

// /work/stickers' audit: the project's presentation ("FB Stories: Current
// Sticker Tool" and "Sticker Tool Improvements", a Figma file of its
// slides), redrawn in HTML and CSS as tiles of one strip, where the other
// projects' overviews have their clips (`.stka-*` in src/sticker-tool.css;
// the strip and its tiles are /work/amo's, `.amor-strip` and `.amor-tile`).
// The words are the slides' own. What the slides show of the old tool
// itself is left out: those are recordings of an internal page, with a
// colleague's name on them.

function Slide({
  name,
  narrow,
  children,
}: {
  name: string
  narrow?: boolean
  children: React.ReactNode
}) {
  return (
    <li className="amor-tile" aria-label={name}>
      <span aria-hidden className="amor-tile-name">
        {name}
      </span>
      <div className="stka" data-narrow={narrow || undefined}>
        {children}
      </div>
    </li>
  )
}

const Kicker = () => <div className="stka-kicker">FB Stories Sticker Tool</div>

function Objective() {
  return (
    <Slide name="Objective" narrow>
      <Kicker />
      <h4>Objective</h4>
      <div className="stka-item">
        <b>Revitalize FB Sticker Tool</b>
        <p>
          To be able to upload, organize, store and view a library of evergreen,
          weekday, seasonal, and holiday stickers targeted towards
          country-specific locale and culture.
        </p>
      </div>
    </Slide>
  )
}

// The six steps of deploying one sticker with the old tool, as the slides
// set them round: 1 at the top left, down to 2, along to 4, up to 5, and
// back along the top to 1.
const STEPS: Array<{
  n: number
  name: string
  does: string
  refresh: "Manual" | "Auto"
  to: "down" | "right" | "up" | "left"
}> = [
  {
    n: 1,
    name: "Upload new sticker",
    does: "Copy effect ID",
    refresh: "Manual",
    to: "down",
  },
  {
    n: 6,
    name: "Designate tray order",
    does: "Input name",
    refresh: "Manual",
    to: "left",
  },
  {
    n: 5,
    name: "Assign sticker collection",
    does: "Input sticker collection",
    refresh: "Auto",
    to: "left",
  },
  {
    n: 2,
    name: "Add tap state variants",
    does: "Upload one tap state PNG",
    refresh: "Manual",
    to: "right",
  },
  {
    n: 3,
    name: "Add sticker labels",
    does: "Input label and tap order",
    refresh: "Auto",
    to: "right",
  },
  {
    n: 4,
    name: "Assign gatekeeper",
    does: "Input GK",
    refresh: "Manual",
    to: "up",
  },
]

function Deployment() {
  return (
    <Slide name="Current tool">
      <Kicker />
      <h4>Sticker Tool Deployment</h4>
      <div className="stka-loop">
        {STEPS.map((step) => (
          <div key={step.n} className="stka-step" data-to={step.to}>
            <span>{step.n}</span>
            <b>{step.name}</b>
            <ol>
              <li>1. {step.does}</li>
              <li>
                <em data-auto={step.refresh === "Auto" || undefined}>
                  2. {step.refresh} refresh
                </em>
              </li>
            </ol>
          </div>
        ))}
      </div>
    </Slide>
  )
}

const CHALLENGES: Array<[name: string, text: string]> = [
  [
    "Unresponsive layout",
    "Fixed tool structure skews forms and can prohibit efficient interaction.",
  ],
  [
    "Manual indexing",
    "Lack of automatic tray ordering can slow the upload process.",
  ],
  [
    "Search dysfunction",
    "Lack of filter classification hinders users finding stickers without an ID.",
  ],
  [
    "Time-consuming UI",
    "Page refreshes and multiple form input incapacity causes upload delays.",
  ],
  [
    "Disorderly storage",
    "Lack of archive abandons stickers once they become inactive.",
  ],
]

function Challenges() {
  return (
    <Slide name="Audit">
      <Kicker />
      <h4>Interface Challenges</h4>
      <div className="stka-cols">
        {CHALLENGES.map(([name, text], i) => (
          <div key={name} className="stka-item">
            <span>{i + 1}</span>
            <b>{name}</b>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </Slide>
  )
}

function Takeaways() {
  return (
    <Slide name="Takeaways" narrow>
      <Kicker />
      <h4>Takeaways</h4>
      <div className="grid gap-10">
        <div className="stka-item">
          <b>Overall</b>
          <p>
            The sticker tool serves its purpose and stands as an infrastructure
            for assets, but not well enough to support both the upload and
            reservoir of a long-term, high-inventory undertaking.
          </p>
        </div>
        <div className="stka-item">
          <b>Build</b>
          <p>
            The best way to approach a solution is from a wide perspective with
            the intention of implementing an intuitive user interface.
          </p>
        </div>
      </div>
    </Slide>
  )
}

const OPPORTUNITIES: Array<[name: string, text: string]> = [
  [
    "WYSIWYG",
    "What You See Is What You Get! Allows for easy upload verification.",
  ],
  [
    "Expandable asset list",
    "Minimal asset list keeps it simple and allows for expansion into a detailed view.",
  ],
  [
    "Drag + drop",
    "Drag and drop to change order in which sticker assets are placed.",
  ],
  [
    "View-as",
    "View WYSIWYG with filtering for a specific country, locale, region, date, etc.",
  ],
  [
    "Archive page",
    "A page with a purpose to store and quickly republish inactive assets.",
  ],
]

function Opportunities() {
  return (
    <Slide name="Proposal">
      <Kicker />
      <h4>Improvement Opportunities</h4>
      <div className="stka-cols">
        {OPPORTUNITIES.map(([name, text]) => (
          <div key={name} className="stka-item">
            <b>{name}</b>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </Slide>
  )
}

/** A wireframe's caption: the slide's name for it and its paragraph. */
function Words({
  name,
  children,
}: {
  name: string
  children: React.ReactNode
}) {
  return (
    <div className="stka-item" style={{ width: 320, flex: "none" }}>
      <b>{name}</b>
      <p>{children}</p>
    </div>
  )
}

/** The slides' zoomed-in rows of the asset list. */
function Rows({ archive }: { archive?: boolean }) {
  const rows = archive
    ? ([
        ["heart_unfun", TbHeartBroken],
        ["flower_frowns", TbHeartBroken],
      ] as const)
    : ([
        ["heart_fun", TbHeart],
        ["flower_smiles", TbHeart],
      ] as const)
  return (
    <div style={{ width: 300 }}>
      <div className="flex justify-end gap-4 pb-2">
        {(archive
          ? ["Search", "Filter"]
          : ["Search", "Filter", "Archive", "Upload"]
        ).map((tag) => (
          <span key={tag} className="w-tag" data-up>
            {tag}
          </span>
        ))}
      </div>
      <div className="w-rows">
        {rows.map(([name, Icon], i) => (
          <div
            key={name}
            style={
              archive ? { gridTemplateColumns: "44px 1fr 110px" } : undefined
            }
          >
            {!archive && <span>{i + 1}</span>}
            <span>
              <Icon size={24} strokeWidth={1.5} />
            </span>
            <span>{name}</span>
            <span>
              {archive ? (
                <i className="w-btn not-italic">Republish</i>
              ) : (
                <i className="w-pill" />
              )}
            </span>
          </div>
        ))}
      </div>
      <div className="flex justify-between pt-2">
        <span className="w-tag" data-up>
          {archive ? "Name" : "Order · Name"}
        </span>
        <span className="w-tag" data-up>
          {archive ? "Quick republish" : "Active"}
        </span>
      </div>
    </div>
  )
}

/** The slides' window: the tray at the left, the asset list at the right. */
function Window({ expanded }: { expanded?: boolean }) {
  return (
    <div className="w-win" style={{ width: 400, flex: "none" }}>
      <div className="flex items-start gap-3">
        <div style={{ width: 118 }}>
          <div className="w-box" style={{ height: 12 }} />
          <div className="w-box w-dots mt-2">
            {Array.from({ length: 15 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 pt-0.5">
          {expanded ? (
            <div className="w-box p-2" style={{ height: 238 }}>
              <div className="flex items-center gap-2">
                <TbHeart size={20} strokeWidth={1.5} />
                heart_fun
              </div>
              <div className="w-rows mt-2" style={{ fontSize: 12 }}>
                {[0, 1, 2].map((n) => (
                  <div
                    key={n}
                    style={{
                      gridTemplateColumns: "18px 1fr 18px",
                      minHeight: 18,
                      font: "inherit",
                    }}
                  >
                    <span />
                    <span />
                    <span>{n}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <span className="w-tag">View-as</span>
              <span className="w-tag">WYSIWYG</span>
            </>
          )}
        </div>
        <div style={{ width: 110 }}>
          <div className="flex justify-end gap-1 pb-2">
            {[0, 1, 2, 3].map((n) => (
              <div
                key={n}
                className="w-box"
                style={{ width: 22, height: 10 }}
              />
            ))}
          </div>
          <div className="w-grid">
            {Array.from({ length: 44 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function Wysiwyg() {
  return (
    <Slide name="Wireframe">
      <div className="stka-wire flex items-center gap-10">
        <Words name="WYSIWYG">
          With the new sticker tool, what you see is what you get. Internal
          users will be able to see the changes they’ve made, in real time,
          exactly as they would look in the tray on the front end.
        </Words>
        <Window />
        <Rows />
      </div>
    </Slide>
  )
}

function DragDrop() {
  return (
    <Slide name="Wireframe">
      <div className="stka-wire flex items-center gap-10">
        <Words name="Drag + drop">
          Allows us to quickly and easily organize assets based on camera tray
          in real time. Drag + drop works reciprocally with the WYSIWYG, asset
          list, and tap state orders in the expanded effect details view.
        </Words>
        <Window expanded />
        <div className="flex flex-col gap-10" style={{ width: 300 }}>
          <Words name="Expandable asset list">
            Hovering over an effect name gives the user a quick overlook of the
            sticker: effect ID, sticker collection, sticker type, and a details
            button.
          </Words>
        </div>
      </div>
    </Slide>
  )
}

function Archive() {
  return (
    <Slide name="Wireframe">
      <div className="stka-wire flex items-center gap-10">
        <Words name="Archive page">
          Asset list features a Quick Republish button that, when clicked, opens
          up the effect’s details page and auto-highlights the GK field for
          change/confirmation in order to proceed.
        </Words>
        <Rows archive />
        <Words name="View-as">
          This feature allows users to view sticker trays they wouldn’t normally
          be able to see. Filter View-As results with Country, Locale, and/or
          Active Dates (past, present, or future) to see what users in other
          countries see.
        </Words>
      </div>
    </Slide>
  )
}

const TILES: Array<{ id: string; Tile: () => React.ReactNode }> = [
  { id: "objective", Tile: Objective },
  { id: "deployment", Tile: Deployment },
  { id: "challenges", Tile: Challenges },
  { id: "takeaways", Tile: Takeaways },
  { id: "opportunities", Tile: Opportunities },
  { id: "wysiwyg", Tile: Wysiwyg },
  { id: "dragdrop", Tile: DragDrop },
  { id: "archive", Tile: Archive },
]

/**
 * The audit, in one row as wide as the window, which behaves as the other
 * projects' strips do (`useDriftStrip`): it drifts sideways slowly, takes a
 * touch, a trackpad, or a drag and a throw, is endless both ways, and holds
 * still under the pointer, where its words can be selected.
 */
export function AuditStrip() {
  const { strip, items } = useDriftStrip(TILES)
  return (
    <figure className="mb-12 flex flex-col gap-3">
      <ul
        ref={strip}
        aria-label="Audit"
        tabIndex={0}
        className="amor-strip stka-strip bleed scrollbar-hide flex cursor-grab gap-3 overflow-x-auto data-[dragging]:cursor-grabbing data-[dragging]:select-none"
      >
        {items.map(({ id, Tile }) => (
          <Tile key={id} />
        ))}
      </ul>
      <figcaption className="text-xs text-muted-foreground">
        From the project’s presentation: the old tool’s audit, and what to build
        in its place
      </figcaption>
    </figure>
  )
}
