import { useEffect, useId, useMemo, useRef, useState } from "react"
import {
  TbAlertTriangle,
  TbArrowLeft,
  TbArrowUp,
  TbCheck,
  TbChevronDown,
  TbCircleArrowUp,
  TbClock,
  TbCurrencyDollar,
  TbDownload,
  TbEye,
  TbGridDots,
  TbLayoutColumns,
  TbLayoutRows,
  TbPencil,
  TbPlus,
  TbSearch,
  TbSettings,
  TbUserPlus,
  TbX,
} from "react-icons/tb"
import {
  ACTIONS,
  APPS,
  DOCUMENTS,
  INTERCOMS,
  LEADS,
  OPPORTUNITIES,
  STATUSES,
} from "@/components/work/internal/data"
import type { Lead, Status } from "@/components/work/internal/data"
import { useIntTheme } from "@/components/work/internal/theme"
import { useScrollThumb } from "@/components/work/scroll-thumb"

// Internal.io's app as one working copy (styles in src/internal-app.css):
// the file's views (My Apps, Home, Leads as a table and as a board, a
// lead's profile and its documents, and the Add new lead dialog), drawn
// from one small state, so a figure starts wherever its chapter is and can
// be used from there. The app switcher goes to My Apps and an app opens to
// Home; a row or a card selects its lead, whose summary stays beside the
// list; the lead's name there opens its profile; the list is searched,
// narrowed to a status from the nav, and sorted by First Call; and the
// dialog adds a lead.
//
// The file's line icons are stood in for by Tabler's nearest (the site's
// icon set); its emoji, its logo, and its people's pictures are its own,
// exported into public/work/internal/. The Intercom tab has no frame in
// the file, so it is there and does nothing.

export type View = "apps" | "home" | "leads" | "profile" | "list"

/**
 * The three pages of the nav the file names but does not draw: People,
 * Companies, and Opportunities. They are worked out from the pages it does
 * draw (Leo, 2026-12-03: "list items in boards in the internal previews
 * should have hover states, and if possible, clickable (if you can
 * interpolate how the whole product works)"): each is the Leads page's
 * frame again, a table of its records with the selected one's summary
 * beside it. Also worked out, not drawn in the file: the profile's Intercom
 * tab, a list of the two-line items the file's panels have; that a card's
 * opportunity goes to the Opportunities page and a conversation to that
 * tab; and that a lead already selected, pressed again, opens.
 */
type Kind = "people" | "companies" | "opportunities"

/** Where a figure's app starts. */
export type Start = {
  view?: View
  layout?: "table" | "board"
  tab?: "info" | "documents" | "intercom"
  dialog?: boolean
}

const emoji = (name: string) => `/work/internal/emoji/${name}.svg`

function Emoji({ name, dim }: { name: string; dim?: boolean }) {
  return (
    <img
      className="int-e"
      data-dim={dim || undefined}
      src={emoji(name)}
      width={24}
      height={24}
      alt=""
      draggable={false}
    />
  )
}

function Face({ lead, large }: { lead: Lead; large?: boolean }) {
  return (
    <span className="int-face" data-large={large || undefined} aria-hidden>
      {lead.photo ? (
        <img
          src={`/work/internal/people/${lead.photo}.webp`}
          width={112}
          height={112}
          alt=""
          draggable={false}
        />
      ) : (
        lead.name[0]
      )}
    </span>
  )
}

const Tag = ({ status, count }: { status: Status; count?: number }) => (
  <span className="int-tag" data-status={status}>
    {status}
    {count !== undefined && <i>{count}</i>}
  </span>
)

/** A card's two-line item: an opportunity, or an Intercom conversation. */
function Item({
  icon,
  name,
  line,
  onClick,
}: {
  icon: React.ReactNode
  name: string
  line: string
  onClick?: () => void
}) {
  return (
    <button type="button" className="int-b int-item" onClick={onClick}>
      {icon}
      <span>
        <span>{name}</span>
        <span>{line}</span>
      </span>
    </button>
  )
}

type Pick = { n?: number; onPick?: (i: number) => void }

const Opportunities = ({ n = 2, onPick }: Pick) =>
  OPPORTUNITIES.slice(0, n).map(([name, sum], i) => (
    <Item
      key={i}
      icon={<TbCurrencyDollar />}
      name={name}
      line={sum}
      onClick={() => onPick?.(i)}
    />
  ))

const Intercoms = ({ n = 1, onPick }: Pick) =>
  INTERCOMS.slice(0, n).map(([name, line], i) => (
    <Item
      key={i}
      icon={<i className="int-mark" />}
      name={name}
      line={line}
      onClick={() => onPick?.(i)}
    />
  ))

// The worked-out pages' columns (four, in the table's width), and who an
// opportunity belongs to and where it stands, which the file does not say.
const GRID = "190px 190px 190px 123px"
const LISTS: Record<
  Kind,
  { title: string; emoji: string; cols: [string, string, string, string] }
> = {
  people: {
    title: "People",
    emoji: "man",
    cols: ["Name", "Email", "Company", "Assigned to"],
  },
  companies: {
    title: "Companies",
    emoji: "department-store",
    cols: ["Company", "Leads", "Assigned to", "Last Activity"],
  },
  opportunities: {
    title: "Opportunities",
    emoji: "rocket",
    cols: ["Opportunity", "Amount", "Lead", "Status"],
  },
}
const DEALS: Array<[lead: string, status: Status]> = [
  ["April Ludgate", "New"],
  ["Donna Marie Meagle", "Working"],
  ["Max Blum", "Follow-up"],
]

const Pair = ({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) => (
  <div className="int-pair">
    <span className="int-b">{label}</span>
    {children}
  </div>
)

const Value = ({ children }: { children: React.ReactNode }) => (
  <span className="int-b" data-wrap>
    {children}
  </span>
)

const NAV: Array<{
  id: string
  name: string
  emoji?: string
  sub?: Status
}> = [
  { id: "home", name: "Home", emoji: "house" },
  { id: "leads", name: "Leads", emoji: "direct-hit" },
  { id: "new", name: "New", sub: "New" },
  { id: "working", name: "Working", sub: "Working" },
  { id: "follow-up", name: "Follow-up", sub: "Follow-up" },
  { id: "people", name: "People", emoji: "man" },
  { id: "companies", name: "Companies", emoji: "department-store" },
  { id: "opportunities", name: "Opportunities", emoji: "rocket" },
]

/**
 * How a change of view moves (Leo, 2026-12-03: "create humane enter and
 * exit view transitions between views that improve the user journey
 * through workflows", for these previews). The motion says where the
 * visitor is going, so the app's map stays in their head:
 * - `deeper` / `shallower`: into an app from My Apps, and back out. The
 *   whole page under the bar grows from, or shrinks back to, what was
 *   pressed.
 * - `forward` / `back`: into a record from its list, and back. The view
 *   comes in from the right and leaves to the left, and the other way
 *   round; the nav stays put.
 * - `down` / `up`: between the nav's pages, the way the nav runs.
 * - `swap`: the same page shown another way (table or board, a tab, a
 *   status): only the list's own area changes, settling in place.
 * - `across`: from one app to another, by the switcher: the page under the
 *   bar settles in place, since neither is above the other.
 * - `close` / `shut`: the dialog going, and the switcher's menu.
 * What leaves does so quickly (150ms) and what arrives takes a little
 * longer (260ms), both easing out, with only `opacity`, `translate`, and
 * `scale` moving. The state changes at once, as before: what was there is
 * left behind as a copy that fades out over the new view (`leave`), so
 * nothing waits on the motion (the demo cursor, a second press). Under
 * reduced motion both are plain fades. Styles: `.int-ghosts`, `data-in`,
 * and `data-out` in src/internal-app.css.
 */
type Motion =
  | "deeper"
  | "shallower"
  | "forward"
  | "back"
  | "up"
  | "down"
  | "swap"
  | "across"
  | "close"
  | "shut"

/** What each motion leaves behind a copy of. */
const LEAVES: Record<Motion, string> = {
  deeper: ":scope > .int-main",
  shallower: ":scope > .int-main",
  forward: ":scope > .int-main > .int-view",
  back: ":scope > .int-main > .int-view",
  up: ":scope > .int-main > .int-view",
  down: ":scope > .int-main > .int-view",
  swap: ":scope > .int-main > .int-view .int-scroll",
  across: ":scope > .int-main",
  close: ":scope > .int-scrim",
  shut: ":scope > .int-menu",
}

/** The attributes a copy keeps: the ones its looks hang on. The rest are
    the hooks the demo cursor and the notes find things by, which a copy
    must not answer to. */
const LOOKS = new Set([
  "data-fill",
  "data-status",
  "data-head",
  "data-sub",
  "data-on",
  "data-square",
  "data-drop",
  "data-dim",
  "data-large",
  "data-wrap",
  "data-asc",
  "data-for",
])

/**
 * Leaves a copy of what a motion is about to replace, where it stood, to
 * fade out over what replaces it; and, for a motion that grows from
 * something pressed, says where that was.
 */
function leave(
  root: HTMLElement,
  layer: HTMLElement,
  motion: Motion,
  from?: Element | null
) {
  const region = root.querySelector<HTMLElement>(LEAVES[motion])
  if (!region) return
  const frame = root.getBoundingClientRect()
  // (The app is drawn scaled in its figure: its own pixels are these.)
  const k = frame.width / root.offsetWidth || 1
  const box = region.getBoundingClientRect()
  const main = root.querySelector(":scope > .int-main")?.getBoundingClientRect()
  if (from && main?.width) {
    const f = from.getBoundingClientRect()
    const x = ((f.left + f.width / 2 - main.left) / main.width) * 100
    const y = ((f.top + f.height / 2 - main.top) / main.height) * 100
    root.style.setProperty("--int-ox", `${x.toFixed(1)}%`)
    root.style.setProperty("--int-oy", `${y.toFixed(1)}%`)
  }
  const ghost = region.cloneNode(true) as HTMLElement
  for (const el of [ghost, ...ghost.querySelectorAll("*")]) {
    for (const name of el.getAttributeNames())
      if (
        name === "id" ||
        name === "for" ||
        (name.startsWith("data-") && !LOOKS.has(name))
      )
        el.removeAttribute(name)
  }
  ghost.setAttribute("data-out", motion)
  ghost.setAttribute("inert", "")
  Object.assign(ghost.style, {
    position: "absolute",
    left: `${(box.left - frame.left) / k}px`,
    top: `${(box.top - frame.top) / k}px`,
    width: `${box.width / k}px`,
    height: `${box.height / k}px`,
    margin: "0",
  })
  layer.appendChild(ghost)
  // A copy starts unscrolled: put its lists where the real ones were.
  const scrolls = (el: HTMLElement) =>
    el.matches(".int-scroll")
      ? [el]
      : [...el.querySelectorAll<HTMLElement>(".int-scroll")]
  const were = scrolls(region)
  scrolls(ghost).forEach((el, i) => (el.scrollTop = were[i]?.scrollTop ?? 0))
  const done = () => ghost.remove()
  ghost.addEventListener("animationend", (e) => e.target === ghost && done())
  setTimeout(done, 500)
}

const KINDS: Array<Kind> = ["people", "companies", "opportunities"]

export function InternalApp({ start = {} }: { start?: Start }) {
  const theme = useIntTheme()
  const [view, setView] = useState<View>(start.view ?? "leads")
  const [layout, setLayout] = useState(start.layout ?? "table")
  const [tab, setTab] = useState(start.tab ?? "info")
  const [kind, setKind] = useState<Kind>("people")
  // The app that is open, and whether the switcher's menu is.
  const [open, setOpen] = useState("customers")
  const [menu, setMenu] = useState(false)
  const app = APPS.find((a) => a.id === open) ?? APPS[0]
  const [chosen, setChosen] = useState(0)
  const [dialog, setDialog] = useState(start.dialog ?? false)
  const [leads, setLeads] = useState(LEADS)
  const [picked, setPicked] = useState("april")
  const [only, setOnly] = useState<Status | null>(null)
  const [query, setQuery] = useState("")
  const [oldest, setOldest] = useState(false)
  const [yes, setYes] = useState(true)

  const lead = leads.find((l) => l.id === picked) ?? leads[0]
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return leads
      .filter((l) => !only || l.status === only)
      .filter(
        (l) =>
          !q ||
          [l.name, l.email, l.company].some((s) => s.toLowerCase().includes(q))
      )
      .sort((a, b) => (oldest ? a.at - b.at : b.at - a.at))
  }, [leads, only, query, oldest])

  // The fields are the browser's own, read when they change: a value set
  // from script (the demo cursor's typing) tells the field with an `input`
  // event, which React's own handler does not hear.
  const search = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const el = search.current
    if (!el) return
    const onInput = () => setQuery(el.value)
    el.addEventListener("input", onInput)
    return () => el.removeEventListener("input", onInput)
  }, [view])
  const first = useRef<HTMLInputElement>(null)
  // How the last change of view moved (`Motion`), for what arrives; and
  // the layer the copies of what left are put in.
  const root = useRef<HTMLDivElement>(null)
  const ghosts = useRef<HTMLDivElement>(null)
  const [moved, setMoved] = useState<Motion>()
  // The thumb shown while one of the app's lists scrolls.
  const thumb = useScrollThumb(root)
  const move = (motion: Motion, change: () => void, from?: Element | null) => {
    if (root.current && ghosts.current)
      leave(root.current, ghosts.current, motion, from)
    change()
    setMoved(motion)
  }
  const shut = () => menu && move("shut", () => setMenu(false))
  /** The switcher: to another of the team's apps, at its Home. */
  const switchTo = (id: string) => {
    if (id === open) return shut()
    // (Two things leave at once: the menu, and the page under the bar.)
    if (root.current && ghosts.current)
      leave(root.current, ghosts.current, "shut")
    move("across", () => {
      setMenu(false)
      setOpen(id)
      setView("home")
    })
  }
  // The switcher's menu shuts on Escape and on a press anywhere else.
  const shutRef = useRef(() => {})
  useEffect(() => {
    shutRef.current = () => void shut()
  })
  useEffect(() => {
    if (!menu) return
    const el = root.current
    const key = (e: KeyboardEvent) => e.key === "Escape" && shutRef.current()
    const press = (e: PointerEvent) => {
      if (
        e.target instanceof Element &&
        !e.target.closest(".int-menu, [data-apps-menu]")
      )
        shutRef.current()
    }
    el?.addEventListener("keydown", key)
    el?.addEventListener("pointerdown", press)
    return () => {
      el?.removeEventListener("keydown", key)
      el?.removeEventListener("pointerdown", press)
    }
  }, [menu])
  const uid = useId()
  const last = useRef<HTMLInputElement>(null)

  const close = () => dialog && move("close", () => setDialog(false))
  const submit = () => {
    const name = [first.current?.value, last.current?.value]
      .map((s) => s?.trim())
      .filter(Boolean)
      .join(" ")
    close()
    if (!name) return
    const added: Lead = {
      id: "added",
      name,
      email: `${name.split(" ")[0].toLowerCase()}@parks.gov`,
      lastActivity: "Today",
      firstCall: "6/15/2020",
      at: 615,
      status: "New",
      company: "",
      owner: "Kimmy S.",
    }
    // (One added lead at a time: a figure's steps add one each round.)
    setLeads((all) => [added, ...all.filter((l) => l.id !== "added")])
    setPicked("added")
    setOnly(null)
    setOldest(false)
  }

  // Where the page showing is in the nav, top to bottom: Home, Leads (and
  // a lead's own page), then the three lists.
  const at = view === "home" ? 0 : view === "list" ? 5 + KINDS.indexOf(kind) : 1
  const go = (id: string) => {
    const item = NAV.find((n) => n.id === id)
    if (id === "home") {
      if (view !== "home") move("up", () => setView("home"))
    } else if (id === "leads" || item?.sub) {
      const sub = item?.sub ?? null
      if (view === "leads" && only === sub) return
      move(
        view === "profile"
          ? "back"
          : view === "leads"
            ? "swap"
            : at > 1
              ? "up"
              : "down",
        () => {
          setView("leads")
          setOnly(sub)
        }
      )
    } else if (id in LISTS) list(id as Kind)
  }
  const list = (to: Kind, row = 0) => {
    if (view === "list" && kind === to) return setChosen(row)
    move(5 + KINDS.indexOf(to) > at ? "down" : "up", () => {
      setKind(to)
      setChosen(row)
      setView("list")
    })
  }
  const profile = (to: "info" | "intercom" = "info") => {
    if (view === "profile") {
      if (tab !== to) move("swap", () => setTab(to))
    } else
      move("forward", () => {
        setTab(to)
        setView("profile")
      })
  }
  const shape = (to: "table" | "board") => {
    if (view === "leads" && layout === to) return
    move(view === "leads" ? "swap" : "back", () => {
      setLayout(to)
      setView("leads")
    })
  }
  /** A lead pressed: selected, or, selected already, opened. */
  const press = (id: string) => (id === lead.id ? profile() : setPicked(id))

  // The worked-out pages' rows, from the same leads.
  const records: Array<{ id: string; cells: Array<string> }> =
    kind === "people"
      ? leads.map((l) => ({
          id: l.id,
          cells: [l.name, l.email, l.company || "--", l.owner],
        }))
      : kind === "companies"
        ? [...new Set(leads.map((l) => l.company).filter(Boolean))].map(
            (company) => {
              const its = leads.filter((l) => l.company === company)
              return {
                id: company,
                cells: [
                  company,
                  String(its.length),
                  its[0].owner,
                  its[0].lastActivity,
                ],
              }
            }
          )
        : OPPORTUNITIES.map(([name, sum], i) => ({
            id: String(i),
            cells: [name, sum, ...DEALS[i % DEALS.length]],
          }))
  const record = records[Math.min(chosen, records.length - 1)]

  const tools = (
    <div className="int-tools">
      <label className="int-b int-search" data-fill="field">
        <TbSearch />
        <input
          ref={search}
          data-search
          type="search"
          placeholder="Search…"
          defaultValue={query}
          aria-label="Search leads"
          autoComplete="off"
        />
      </label>
      <div className="flex" role="group" aria-label="View">
        <button
          type="button"
          className="int-b"
          data-square
          data-view="table"
          data-fill={
            view === "leads" && layout === "table" ? "active" : undefined
          }
          aria-pressed={view === "leads" && layout === "table"}
          aria-label="Table"
          onClick={() => shape("table")}
        >
          <TbLayoutRows />
        </button>
        <button
          type="button"
          className="int-b"
          data-square
          data-view="board"
          data-fill={
            view === "profile" || layout === "board" ? "active" : undefined
          }
          aria-pressed={layout === "board"}
          aria-label="Board"
          onClick={() => shape("board")}
        >
          <TbLayoutColumns />
        </button>
      </div>
    </div>
  )

  const newLead = (
    <div className="int-head-right">
      <button
        type="button"
        className="int-b"
        data-fill="accent"
        data-new
        onClick={() => setDialog(true)}
      >
        <TbPlus />
        <span>New lead</span>
      </button>
    </div>
  )

  const side = (
    <>
      <div className="int-card">
        <span className="int-b int-title int-l">Related Opportunities</span>
        <Opportunities onPick={(i) => list("opportunities", i)} />
      </div>
      <div className="int-card">
        <span className="int-b int-title int-l">Recent Intercoms</span>
        <Intercoms onPick={() => profile("intercom")} />
      </div>
    </>
  )

  return (
    <div
      ref={root}
      className="int"
      data-theme={theme}
      data-app-view={view}
      data-in={moved}
    >
      <header className="int-bar">
        <div>
          {view === "apps" ? (
            <span className="int-logo">
              <img
                data-for="dark"
                src="/work/internal/logo-dark.svg"
                width={76}
                height={16}
                alt="Internal"
              />
              <img
                data-for="light"
                src="/work/internal/logo-light.svg"
                width={76}
                height={16}
                alt="Internal"
              />
            </span>
          ) : (
            // (No chevron after the grid, though the file has one: Leo,
            // 2026-12-03, "get rid of the down chevron next too the top
            // left appgrid icon".)
            <button
              type="button"
              className="int-b"
              data-square
              data-switch
              aria-label="My Apps"
              onClick={(e) =>
                move("shallower", () => setView("apps"), e.currentTarget)
              }
            >
              <TbGridDots />
            </button>
          )}
        </div>
        {view === "apps" ? (
          <span className="int-b int-search" data-fill="field">
            <TbSearch />
            <span className="int-2">Search apps…</span>
          </span>
        ) : (
          <button
            type="button"
            className="int-b int-2"
            data-drop
            data-apps-menu
            aria-haspopup="menu"
            aria-expanded={menu}
            onClick={() => (menu ? shut() : setMenu(true))}
          >
            <span>{app.name}</span>
            <TbChevronDown />
          </button>
        )}
        {view === "apps" ? (
          <div>
            <span className="int-b" data-drop>
              <span>Kimmy S.</span>
              <TbChevronDown />
            </span>
          </div>
        ) : (
          <div>
            {view === "leads" && layout === "table" && (
              <span className="int-b" data-square data-fill="alert">
                <TbAlertTriangle />
              </span>
            )}
            <span className="int-b">
              <TbUserPlus />
              <span>Share</span>
            </span>
            <span className="int-b">
              <TbPencil />
              <span>Edit</span>
            </span>
            <span className="int-b" data-drop>
              <TbSettings />
              <TbChevronDown />
            </span>
          </div>
        )}
      </header>

      {/* (Keyed: My Apps and an app are two pages under the bar, so one
          leaves and the other arrives.) */}
      <div className="int-main" key={view === "apps" ? "apps" : open}>
        {view === "apps" ? (
          <nav className="int-nav" aria-label="Workspace">
            <span className="int-b">
              <TbUserPlus />
              <span>Invite</span>
            </span>
            <span className="int-b">
              <TbCircleArrowUp />
              <span>Upgrade</span>
            </span>
            <span className="int-b">
              <TbClock />
              <span>Recent</span>
            </span>
            <span className="int-b" data-sub>
              <span>Customers</span>
            </span>
            <span className="int-b" data-sub>
              <span>Document…</span>
            </span>
            <span className="int-b">
              <TbClock />
              <span>Unpublished</span>
            </span>
            <span className="int-b" data-sub>
              <span>Approval Tool</span>
            </span>
            <span className="int-b" data-sub>
              <span>Support Tool</span>
            </span>
          </nav>
        ) : app.panels ? (
          <nav className="int-nav" aria-label={app.name}>
            <span className="int-b" data-fill="nav">
              <Emoji name="house" />
              <span>Home</span>
            </span>
            {app.pages?.map((page) => (
              <span key={page} className="int-b" data-sub>
                <span>{page}</span>
              </span>
            ))}
          </nav>
        ) : (
          <nav className="int-nav" aria-label="Customers">
            {NAV.map((item) => {
              const on =
                item.id === "home"
                  ? view === "home"
                  : item.id === "leads"
                    ? view === "leads" || view === "profile"
                    : view === "list" && item.id === kind
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  className="int-b"
                  data-nav={item.id}
                  data-sub={item.sub ? "" : undefined}
                  data-on={
                    item.sub && view === "leads" && only === item.sub
                      ? ""
                      : undefined
                  }
                  data-fill={on ? "nav" : undefined}
                >
                  {item.emoji && <Emoji name={item.emoji} dim={!on} />}
                  <span>{item.name}</span>
                </button>
              )
            })}
          </nav>
        )}

        {view === "apps" && (
          <section className="int-view">
            <div className="int-head">
              <span className="int-b int-title int-l">
                <TbGridDots />
                <span>My Apps</span>
              </span>
              <div style={{ gap: 8 }}>
                <span className="int-b" data-fill="accent">
                  <TbPlus />
                  <span>New app</span>
                </span>
                <span className="int-b" data-drop>
                  <TbSettings />
                  <TbChevronDown />
                </span>
              </div>
            </div>
            <div className="int-apps" data-apps>
              {APPS.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  className="int-app"
                  data-app={tile.id}
                  onClick={(e) =>
                    move(
                      "deeper",
                      () => {
                        setOpen(tile.id)
                        setView("home")
                      },
                      e.currentTarget
                    )
                  }
                >
                  <i>
                    <img
                      src={emoji(tile.emoji)}
                      width={36}
                      height={36}
                      alt=""
                      draggable={false}
                    />
                  </i>
                  <span>{tile.name}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {app.panels && view !== "apps" && (
          <section className="int-view">
            <div className="int-head">
              <span className="int-b int-title int-l">
                <Emoji name={app.emoji} />
                <span>{app.name}</span>
              </span>
              <div className="int-tools">
                <span className="int-b int-search" data-fill="field">
                  <TbSearch />
                  <span className="int-2">Search…</span>
                </span>
              </div>
            </div>
            <div className="int-home">
              {app.panels.map((panel) => (
                <div key={panel.title} className="int-card">
                  <span className="int-b" style={{ padding: 8 }}>
                    {panel.title}
                  </span>
                  {panel.items.map(([name, line]) => (
                    <Item
                      key={name}
                      icon={<Emoji name={app.emoji} />}
                      name={name}
                      line={line}
                    />
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}

        {!app.panels && view === "home" && (
          <section className="int-view">
            <div className="int-head">
              <span className="int-b int-title int-l">
                <Emoji name="house" />
                <span>Home</span>
              </span>
              <div className="int-tools">
                <span className="int-b int-search" data-fill="field">
                  <TbSearch />
                  <span className="int-2">Search…</span>
                </span>
                <span
                  className="int-b"
                  data-drop
                  data-fill="accent"
                  style={{ paddingRight: 8 }}
                >
                  <TbPlus />
                  <TbChevronDown />
                </span>
              </div>
            </div>
            <div className="int-home">
              <div className="int-card" data-panel="opportunities">
                <span className="int-b" style={{ padding: 8 }}>
                  Opportunities
                </span>
                <Opportunities n={3} onPick={(i) => list("opportunities", i)} />
              </div>
              <div className="int-card" data-panel="intercoms">
                <span className="int-b" style={{ padding: 8 }}>
                  Recent Intercoms
                </span>
                <Intercoms
                  n={5}
                  onPick={(i) => {
                    // (Whose conversation each is, the file does not say.)
                    setPicked(LEADS[i % LEADS.length].id)
                    profile("intercom")
                  }}
                />
              </div>
              <div className="int-card" data-panel="review">
                <span className="int-b" style={{ padding: 8 }}>
                  Accounts Requiring Review
                </span>
                <div className="int-mini" data-head>
                  <span className="int-b">Name</span>
                  <span className="int-b">Email</span>
                  <span className="int-b">Status</span>
                  <span className="int-b">Action</span>
                </div>
                {["titus", "donna", "john"].map((id) => {
                  const l = LEADS.find((x) => x.id === id)
                  if (!l) return null
                  return (
                    <div key={id} className="int-mini">
                      <span className="int-b">
                        <span>{l.name}</span>
                      </span>
                      <span className="int-b int-2">
                        <span>{l.email}</span>
                      </span>
                      <span>
                        <Tag status="New" />
                      </span>
                      <button
                        type="button"
                        className="int-b"
                        data-fill="go"
                        data-review={id}
                        onClick={() => {
                          setPicked(id)
                          profile()
                        }}
                      >
                        Go →
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {!app.panels && view === "leads" && (
          <section className="int-view">
            <div className="int-head">
              <div className="int-head-left">
                <span className="int-b int-title int-l">
                  <Emoji name="direct-hit" />
                  <span>Leads</span>
                </span>
                {tools}
              </div>
              {newLead}
            </div>
            <div className="int-body">
              <div className="int-scroll" data-list>
                {/* (Keyed: the list shown another way arrives afresh.) */}
                <div className="int-swap" key={`${layout}:${only}`}>
                  {layout === "table" ? (
                    <div className="int-table" role="grid" aria-label="Leads">
                      <div className="int-tr" data-head role="row">
                        <span className="int-b">Last Activity</span>
                        <span className="int-b">Name</span>
                        <span className="int-b">Email</span>
                        <button
                          type="button"
                          className="int-b"
                          data-drop
                          data-sort
                          data-asc={oldest ? "" : undefined}
                          aria-label={`First Call, ${oldest ? "oldest" : "newest"} first`}
                          onClick={() => setOldest((o) => !o)}
                        >
                          <span>First Call</span>
                          <TbArrowUp />
                        </button>
                        <span className="int-b">Status</span>
                        <span className="int-b">Company</span>
                      </div>
                      {shown.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          role="row"
                          className="int-tr"
                          data-row={l.id}
                          aria-selected={l.id === lead.id}
                          onClick={() => press(l.id)}
                        >
                          <span className="int-b int-2">{l.lastActivity}</span>
                          <span className="int-b">
                            <span>{l.name}</span>
                          </span>
                          <span className="int-b int-2">
                            <span>{l.email}</span>
                          </span>
                          <span className="int-b int-2">{l.firstCall}</span>
                          <span>
                            <Tag status={l.status} />
                          </span>
                          <span className="int-b int-2">
                            <span>{l.company || "--"}</span>
                          </span>
                        </button>
                      ))}
                      {!shown.length && (
                        <p className="int-empty">No leads match.</p>
                      )}
                    </div>
                  ) : (
                    <div className="int-board" style={{ padding: 4 }}>
                      {STATUSES.map((status) => {
                        const cards = shown.filter((l) => l.status === status)
                        return (
                          <div
                            key={status}
                            className="int-col"
                            data-col={status}
                          >
                            <Tag status={status} count={cards.length} />
                            {cards.map((l) => (
                              <button
                                key={l.id}
                                type="button"
                                className="int-lead"
                                data-card={l.id}
                                aria-selected={l.id === lead.id}
                                onClick={() => press(l.id)}
                              >
                                <header>
                                  <Face lead={l} />
                                  <span>
                                    <span>{l.name}</span>
                                    <span className="int-2">{l.email}</span>
                                  </span>
                                </header>
                                <div>
                                  {l.company && (
                                    <span
                                      className={
                                        l.id === lead.id ? undefined : "int-2"
                                      }
                                    >
                                      {l.company}
                                    </span>
                                  )}
                                  <span>
                                    <span className="int-2">Assigned to</span>
                                    <u>{l.owner}</u>
                                  </span>
                                </div>
                              </button>
                            ))}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
              <aside className="int-side">
                <div className="int-card" data-summary>
                  <button
                    type="button"
                    className="int-b int-title int-l"
                    style={{ width: "auto", alignSelf: "flex-start" }}
                    data-open
                    aria-label={`Open ${lead.name}`}
                    onClick={() => profile()}
                  >
                    <span>{lead.name}</span>
                  </button>
                  <Pair label="ID">
                    <Value>12345</Value>
                  </Pair>
                  <Pair label="Company">
                    <Value>{lead.company || "--"}</Value>
                  </Pair>
                  <Pair label="First Call">
                    <Value>{lead.firstCall}</Value>
                  </Pair>
                  <Pair label="Status">
                    <Tag status={lead.status} />
                  </Pair>
                </div>
                {side}
              </aside>
            </div>
          </section>
        )}

        {!app.panels && view === "list" && (
          <section className="int-view" key={kind}>
            <div className="int-head">
              <div className="int-head-left">
                <span className="int-b int-title int-l">
                  <Emoji name={LISTS[kind].emoji} />
                  <span>{LISTS[kind].title}</span>
                </span>
                <span className="int-b int-search" data-fill="field">
                  <TbSearch />
                  <span className="int-2">Search…</span>
                </span>
              </div>
              <div className="int-head-right" />
            </div>
            <div className="int-body">
              <div className="int-scroll" data-list>
                <div
                  className="int-table"
                  role="grid"
                  aria-label={LISTS[kind].title}
                >
                  <div
                    className="int-tr"
                    data-head
                    role="row"
                    style={{ gridTemplateColumns: GRID }}
                  >
                    {LISTS[kind].cols.map((col) => (
                      <span key={col} className="int-b">
                        {col}
                      </span>
                    ))}
                  </div>
                  {records.map((r, i) => (
                    <button
                      key={r.id}
                      type="button"
                      role="row"
                      className="int-tr"
                      data-record={r.id}
                      style={{ gridTemplateColumns: GRID }}
                      aria-selected={r === record}
                      onClick={() => {
                        // (A person selected already, pressed again, opens.)
                        if (kind === "people" && r === record) {
                          setPicked(r.id)
                          profile()
                        } else setChosen(i)
                      }}
                    >
                      {r.cells.map((cell, c) =>
                        kind === "opportunities" && c === 3 ? (
                          <span key={c}>
                            <Tag status={cell as Status} />
                          </span>
                        ) : (
                          <span key={c} className={c ? "int-b int-2" : "int-b"}>
                            <span>{cell}</span>
                          </span>
                        )
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <aside className="int-side">
                <div className="int-card" data-summary>
                  <span className="int-b int-title int-l">
                    <span>{record.cells[0]}</span>
                  </span>
                  {record.cells.slice(1).map((cell, c) => (
                    <Pair key={c} label={LISTS[kind].cols[c + 1]}>
                      {kind === "opportunities" && c === 2 ? (
                        <Tag status={cell as Status} />
                      ) : (
                        <Value>{cell}</Value>
                      )}
                    </Pair>
                  ))}
                </div>
                {side}
              </aside>
            </div>
          </section>
        )}

        {!app.panels && view === "profile" && (
          <section className="int-view">
            <div className="int-head">
              <div className="int-head-left">
                <div>
                  <button
                    type="button"
                    className="int-b int-2"
                    data-back
                    onClick={() => move("back", () => setView("leads"))}
                  >
                    <TbArrowLeft />
                    <span>Leads</span>
                  </button>
                  <span className="int-b int-2">/</span>
                  <span className="int-b">
                    {lead.name.split(" ")[0]} {lead.name.split(" ").at(-1)?.[0]}
                    .
                  </span>
                </div>
                {tools}
              </div>
              {newLead}
            </div>
            <div className="int-body">
              <div className="int-scroll int-profile" data-list>
                <div className="int-who">
                  <Face lead={lead} large />
                  <span>
                    <span className="int-l">{lead.name}</span>
                    <span className="int-2">
                      {[lead.title, lead.company].filter(Boolean).join(" @ ") ||
                        lead.email}
                    </span>
                  </span>
                </div>
                <div className="int-tabs" role="tablist">
                  {(
                    [
                      ["info", "Basic info", "waving-hand"],
                      ["documents", "Documents", "page"],
                      ["intercom", "Intercom", "speech-bubble"],
                    ] as const
                  ).map(([id, name, e]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      className="int-b"
                      data-tab={id}
                      aria-selected={tab === id}
                      data-fill={tab === id ? "tab" : undefined}
                      onClick={() =>
                        tab === id || move("swap", () => setTab(id))
                      }
                    >
                      <Emoji name={e} dim={tab !== id} />
                      <span>{name}</span>
                    </button>
                  ))}
                </div>
                <div className="int-swap" key={tab}>
                  {tab === "info" ? (
                    <>
                      <div className="int-card" data-contact>
                        <div className="int-card-head">
                          <span className="int-b int-title int-l">Contact</span>
                          <span className="int-b int-2">
                            <TbPencil />
                            <span>Edit</span>
                          </span>
                        </div>
                        <div className="int-cols">
                          <div>
                            <Pair label="ID">
                              <Value>12345</Value>
                            </Pair>
                            <Pair label="First name">
                              <Value>{lead.name.split(" ")[0]}</Value>
                            </Pair>
                            <Pair label="Last name">
                              <Value>{lead.name.split(" ").at(-1)}</Value>
                            </Pair>
                            <Pair label="Status">
                              <Tag status={lead.status} />
                            </Pair>
                          </div>
                          <div>
                            <Pair label="Email">
                              <Value>{lead.email}</Value>
                            </Pair>
                            <Pair label="Company">
                              <Value>{lead.company || "--"}</Value>
                            </Pair>
                            <Pair label="Added">
                              <Value>{lead.firstCall}</Value>
                            </Pair>
                            <Pair label="Title">
                              <Value>{lead.title ?? "--"}</Value>
                            </Pair>
                          </div>
                        </div>
                      </div>
                      <div className="int-card">
                        <div className="int-card-head">
                          <span className="int-b int-title int-l">Details</span>
                          <span className="int-b int-2">
                            <TbPencil />
                            <span>Edit</span>
                          </span>
                        </div>
                        <div className="int-cols">
                          <div>
                            <Pair label="Size">
                              <Value>100 seats</Value>
                            </Pair>
                            <Pair label="Use case">
                              <Value>
                                A hac montes a posuere ornare a mauris quam ad
                                cum cum a nunc parturient.
                              </Value>
                            </Pair>
                          </div>
                          <div>
                            <Pair label="Notes">
                              <Value>
                                Parturient interdum mus suspendisse nec nunc
                                quam felis iaculis ligula aliquet donec.
                              </Value>
                            </Pair>
                            <Pair label="Next steps">
                              <Value>
                                Vestibulum dictumst sit hac ad a nullam.
                              </Value>
                            </Pair>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : tab === "intercom" ? (
                    <div className="int-card int-docs" data-intercoms>
                      <Intercoms n={INTERCOMS.length} />
                    </div>
                  ) : (
                    <div className="int-card int-docs" data-docs>
                      {DOCUMENTS.map(([file, sort, date], i) => (
                        <div key={i} className="int-doc">
                          <span className="int-b">{file}</span>
                          <span className="int-b int-2">{sort}</span>
                          <span className="int-b int-2">{date}</span>
                          <button
                            type="button"
                            className="int-b"
                            data-square
                            aria-label={`View ${file}`}
                          >
                            <TbEye />
                          </button>
                          <button
                            type="button"
                            className="int-b"
                            data-square
                            aria-label={`Download ${file}`}
                          >
                            <TbDownload />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <aside className="int-side">
                <div className="int-card" data-actions>
                  <span className="int-b int-title int-l">Actions</span>
                  {ACTIONS.map((action) => (
                    <div key={action} className="int-act">
                      <span className="int-b">{action}</span>
                      <button type="button" className="int-b" data-fill="go">
                        Go →
                      </button>
                    </div>
                  ))}
                </div>
                {side}
              </aside>
            </div>
          </section>
        )}
      </div>

      {menu && (
        <div className="int-menu" role="menu" aria-label="Switch app">
          {APPS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitemradio"
              aria-checked={item.id === open}
              className="int-b"
              data-switch-to={item.id}
              data-fill={item.id === open ? "active" : undefined}
              onClick={() => switchTo(item.id)}
            >
              <Emoji name={item.emoji} />
              <span>{item.name}</span>
              {item.id === open && <TbCheck />}
            </button>
          ))}
          <hr />
          <button
            type="button"
            role="menuitem"
            className="int-b"
            data-switch-to="apps"
            onClick={(e) => {
              if (root.current && ghosts.current)
                leave(root.current, ghosts.current, "shut")
              move(
                "shallower",
                () => {
                  setMenu(false)
                  setView("apps")
                },
                e.currentTarget
              )
            }}
          >
            <TbGridDots />
            <span>My Apps</span>
          </button>
        </div>
      )}
      <div ref={ghosts} className="int-ghosts" aria-hidden />
      <i ref={thumb} className="scroll-thumb" aria-hidden />
      {dialog && (
        <div
          className="int-scrim"
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <div
            className="int-dialog"
            role="dialog"
            aria-label="Add new lead"
            data-dialog
          >
            <div>
              <div className="int-card-head">
                <span className="int-b int-title int-l">Add new lead</span>
                <button
                  type="button"
                  className="int-b int-close"
                  data-fill="field"
                  data-close
                  aria-label="Close"
                  onClick={close}
                >
                  <TbX />
                </button>
              </div>
              <div className="int-form">
                <label htmlFor={`${uid}first`}>First name</label>
                <span className="int-b int-field" data-fill="field">
                  <input
                    ref={first}
                    id={`${uid}first`}
                    data-first
                    placeholder="Enter name…"
                    autoComplete="off"
                  />
                </span>
              </div>
              <div className="int-form">
                <label htmlFor={`${uid}last`}>Last name</label>
                <span className="int-b int-field" data-fill="field">
                  <input
                    ref={last}
                    id={`${uid}last`}
                    data-last
                    placeholder="Enter name…"
                    autoComplete="off"
                  />
                </span>
              </div>
              {["Role", "Permissions"].map((name) => (
                <div key={name} className="int-form">
                  <span>{name}</span>
                  <span className="int-b int-field int-2" data-fill="field">
                    <span>Select…</span>
                    <TbChevronDown style={{ color: "var(--int-fg)" }} />
                  </span>
                </div>
              ))}
              <div className="int-form">
                <span>Radio</span>
                <div
                  className="int-radios"
                  role="radiogroup"
                  aria-label="Radio"
                >
                  {[true, false].map((value) => (
                    <button
                      key={String(value)}
                      type="button"
                      role="radio"
                      className="int-b int-radio"
                      data-radio={value ? "yes" : "no"}
                      aria-checked={yes === value}
                      onClick={() => setYes(value)}
                    >
                      <i />
                      <span>{value ? "Yes" : "No"}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <footer>
              <button
                type="button"
                className="int-b int-2"
                data-cancel
                onClick={close}
              >
                Cancel
              </button>
              <button
                type="button"
                className="int-b"
                data-fill="accent"
                data-submit
                onClick={submit}
              >
                Submit
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  )
}
