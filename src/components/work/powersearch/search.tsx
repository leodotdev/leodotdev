import { useEffect, useMemo, useRef, useState } from "react"
import {
  TbBolt,
  TbHistory,
  TbSearch,
  TbTag,
  TbFileText,
  TbCircleDot,
} from "react-icons/tb"
import {
  EVERYONE,
  FIELDS,
  FIELD_LIST,
  PEOPLE,
  RECENTS,
  RESTING,
  TAGS,
  TASKS,
  fieldOf,
  personOf,
} from "@/components/work/powersearch/data"
import type {
  Field,
  Person,
  Recent,
  Task,
} from "@/components/work/powersearch/data"
import { useScrollThumb } from "@/components/work/scroll-thumb"

// /work/powersearch's working copy (styles: `.ps-*` in src/powersearch.css):
// PowerSearch as the Figma file's spec frames draw it (file
// `XjczIDoqy5kjW8I6vooJA3`): a search field over a page of results, which,
// focused, opens a typeahead under it in four columns, a blended one of
// fields, people, groups, and recent searches, then People, Tags, and
// Fields. What is chosen becomes a token in the field: a person or a tag on
// its own, or a field, its operator, and its values ("{Field} {Operator}
// {Value}", as the file writes it). The behavior is the file's, from its
// frames and their notes:
//
// - Results begin rendering after the first keystroke, as shimmering
//   skeletons, each result rendering on its own as it loads, top to bottom.
// - What has been typed is highlighted in each result, at the start of any
//   word it begins ("Cat" in "George Catstanza").
// - A blended result that is a whole search (a recent one, "Owner is …") is
//   bold, and choosing it runs the search.
// - The Fields column is static; a field that matches what has been typed
//   is shown in the blended column ("Creator is…").
// - Choosing a field begins a token, "{Field} {Operator}", ready for a
//   value, and the columns become that field's values: its recent ones and
//   its favorites. A field that takes several values keeps its token open
//   after one is chosen: a comma adds another, and a space closes it ("playdoh
//   to concrete"). A closed token is one piece, with a line between its parts
//   under the pointer, and Clear is offered once there is one.
// - Save is offered as soon as there is anything in the field.
// - Up and down go to the typeahead, left and right move between its
//   columns; Enter in the typeahead chooses, Enter in the field closes it and
//   searches; Esc closes it. One delete de-tokenizes the last token, and a
//   second deletes a character.
// - Results are pushed down while the typeahead is open (the file's
//   preferred option), and are always on white.
//
// What the file leaves undrawn is worked out to match: the results' rows
// (its card is empty), "View all…" (it opens the rest of a column), and a
// field's values where they are not people or tags.

export type Value =
  | { kind: "person"; id: string }
  | { kind: "tag"; tag: string }
  | { kind: "text"; text: string }

export type Token =
  | { kind: "value"; value: Value }
  | { kind: "field"; field: string; values: Array<Value>; open: boolean }

/** Where a figure starts: the field's tokens, what is typed, and whether the typeahead is open. */
export type Start = {
  tokens?: Array<Token>
  draft?: string
  open?: boolean
  /** The item under the keyboard's selection: a column and a row. */
  active?: [number, number]
}

const label = (value: Value) =>
  value.kind === "person"
    ? (personOf(value.id)?.name ?? value.id)
    : value.kind === "tag"
      ? value.tag
      : value.text

const same = (a: Value, b: Value) => label(a) === label(b) && a.kind === b.kind

// ── Matching and highlighting ────────────────────────────────────────────

/** Where `q` begins a word of `text`: the ranges to highlight. */
function matches(text: string, q: string): Array<[number, number]> {
  const needle = q.trim().toLowerCase()
  if (!needle) return []
  const hay = text.toLowerCase()
  const out: Array<[number, number]> = []
  let at = hay.indexOf(needle)
  while (at !== -1) {
    // At the start of the text, or of a word (after a space or punctuation).
    if (at === 0 || /[\s\-.(“"’']/.test(hay[at - 1]))
      out.push([at, at + needle.length])
    at = hay.indexOf(needle, at + 1)
  }
  return out
}

const hits = (text: string, q: string) => matches(text, q).length > 0

/** Text with what has been typed highlighted, as the file draws it. */
function Hi({ text, q }: { text: string; q: string }) {
  const ranges = matches(text, q)
  if (!ranges.length) return <>{text}</>
  const parts: Array<React.ReactNode> = []
  let last = 0
  ranges.forEach(([from, to], i) => {
    if (from > last) parts.push(text.slice(last, from))
    parts.push(<mark key={i}>{text.slice(from, to)}</mark>)
    last = to
  })
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}

// ── The typeahead's columns ──────────────────────────────────────────────

type Item =
  | { kind: "field"; field: string }
  | { kind: "who"; id: string }
  | { kind: "recent"; recent: Recent }
  | { kind: "tag"; tag: string }
  | { kind: "fieldname"; field: string }
  | { kind: "option"; text: string }
  | { kind: "describe"; text: string }
  | { kind: "more"; column: string }
  /** The words typed, searched as plain text (the Geodesic pass's first row). */
  | { kind: "plain"; text: string }

type Column = {
  id: string
  title?: string
  items: Array<Item>
  /** Rendered at once, never loading (the static Fields column). */
  fixed?: boolean
}

const keyOf = (item: Item) =>
  item.kind === "who"
    ? `who:${item.id}`
    : item.kind === "recent"
      ? `recent:${item.recent.field}:${item.recent.value}`
      : item.kind === "tag"
        ? `tag:${item.tag}`
        : item.kind === "field" || item.kind === "fieldname"
          ? `${item.kind}:${item.field}`
          : item.kind === "more"
            ? `more:${item.column}`
            : `${item.kind}:${item.text}`

/** The field token still taking values, if there is one (always the last). */
const openField = (tokens: Array<Token>) => {
  const last = tokens.at(-1)
  return last?.kind === "field" && last.open ? last : undefined
}

function columnsOf(
  tokens: Array<Token>,
  draft: string,
  more: Set<string>,
  look: Look
): Array<Column> {
  const q = draft.trim()
  const fieldsColumn: Column = {
    id: "fields",
    // (The Geodesic pass titles it "Search by…".)
    title: look === "geodesic" ? "Search by…" : "Fields",
    fixed: true,
    items: [
      ...(more.has("fields") ? FIELDS.map((f) => f.id) : FIELD_LIST).map(
        (field): Item => ({ kind: "fieldname", field })
      ),
      ...(more.has("fields")
        ? []
        : [{ kind: "more", column: "fields" } as Item]),
    ],
  }
  const open = openField(tokens)
  if (open) {
    const field = fieldOf(open.field)
    const chosen = new Set(open.values.map(label))
    const fresh = (who: Person) => !chosen.has(who.name)
    if (field.takes === "people") {
      const pool = q
        ? EVERYONE.filter((who) => hits(who.name, q) && fresh(who))
        : RESTING.blended.map((id) => personOf(id) as Person).filter(fresh)
      const pick = (ids: Array<string>) =>
        ids
          .map((id) => personOf(id) as Person)
          .filter((who) => fresh(who) && (!q || hits(who.name, q)))
          .map((who): Item => ({ kind: "who", id: who.id }))
      return [
        {
          id: "blended",
          items: pool.slice(0, 6).map((who) => ({ kind: "who", id: who.id })),
        },
        // (The file's "Recent {Values}" and "Favorite {Values}", for a field
        // that takes people.)
        { id: "recent", title: "Recent People", items: pick(RESTING.recent) },
        {
          id: "favorite",
          title: "Favorite People",
          items: pick(RESTING.favorite),
        },
        fieldsColumn,
      ]
    }
    if (field.takes === "tags") {
      const left = TAGS.filter((tag) => !chosen.has(tag))
      const pool = q ? left.filter((tag) => hits(tag, q)) : left
      return [
        {
          id: "blended",
          items: pool.slice(0, 6).map((tag) => ({ kind: "tag", tag })),
        },
        {
          id: "recent",
          title: "Recent Tags",
          items: ["needs design", "react", "urgent", "pending-review"]
            .filter((tag) => !chosen.has(tag) && (!q || hits(tag, q)))
            .map((tag) => ({ kind: "tag", tag })),
        },
        {
          id: "favorite",
          title: "Favorite Tags",
          items: ["contextual", "critical-path", "monorepo"]
            .filter((tag) => !chosen.has(tag) && (!q || hits(tag, q)))
            .map((tag) => ({ kind: "tag", tag })),
        },
        fieldsColumn,
      ]
    }
    if (field.takes === "text") {
      return [
        {
          id: "blended",
          items: q ? [{ kind: "describe", text: q }] : [],
        },
        fieldsColumn,
      ]
    }
    return [
      {
        id: "options",
        title: field.name,
        items: field.takes
          .filter((text) => !q || hits(text, q))
          .map((text) => ({ kind: "option", text })),
      },
      fieldsColumn,
    ]
  }
  if (!q) {
    return [
      {
        id: "blended",
        items: RESTING.blended.map((id) => ({ kind: "who", id })),
      },
      {
        id: "people",
        title: "People",
        items: RESTING.people.map((id) => ({ kind: "who", id })),
      },
      {
        id: "tags",
        title: "Tags",
        items: [
          ...(more.has("tags") ? TAGS.slice(0, 12) : RESTING.tags).map(
            (tag): Item => ({ kind: "tag", tag })
          ),
          ...(more.has("tags")
            ? []
            : [{ kind: "more", column: "tags" } as Item]),
        ],
      },
      fieldsColumn,
    ]
  }
  // Something typed: the blended column takes what matches of the fields,
  // the groups, the people the People column has no room for, and the
  // recent searches, up to six; People and Tags are their own matches.
  const people = PEOPLE.filter((who) => hits(who.name, q))
  const tags = TAGS.filter((tag) => hits(tag, q))
  const blended: Array<Item> = [
    // (The Geodesic pass puts the words themselves first, as plain text.)
    ...(look === "geodesic" ? [{ kind: "plain", text: q } as Item] : []),
    ...FIELDS.filter((f) => hits(f.name, q))
      .slice(0, 1)
      .map((f): Item => ({ kind: "field", field: f.id })),
    ...EVERYONE.filter((who) => who.group && hits(who.name, q))
      .slice(0, 2)
      .map((who): Item => ({ kind: "who", id: who.id })),
    ...people.slice(5).map((who): Item => ({ kind: "who", id: who.id })),
    ...RECENTS.filter(
      (r) => hits(r.value, q) || hits(fieldOf(r.field).name, q)
    ).map((recent): Item => ({ kind: "recent", recent })),
  ].slice(0, 6)
  return [
    { id: "blended", items: blended },
    {
      id: "people",
      title: "People",
      items: people.slice(0, 5).map((who) => ({ kind: "who", id: who.id })),
    },
    {
      id: "tags",
      title: "Tags",
      items: [
        ...tags
          .slice(0, more.has("tags") ? 12 : 6)
          .map((tag): Item => ({ kind: "tag", tag })),
        ...(tags.length > 6 && !more.has("tags")
          ? [{ kind: "more", column: "tags" } as Item]
          : []),
      ],
    },
    fieldsColumn,
  ]
}

// ── The search itself ─────────────────────────────────────────────────────

function valueMatches(task: Task, value: Value) {
  if (value.kind === "person")
    return (
      task.owner.includes(value.id) ||
      task.creator === value.id ||
      task.subscribers.includes(value.id)
    )
  if (value.kind === "tag") return task.tags.includes(value.tag)
  return (
    hits(task.title, value.text) || task.tags.some((t) => hits(t, value.text))
  )
}

function fieldMatches(task: Task, field: Field, value: Value) {
  const text = label(value)
  switch (field.id) {
    case "owner":
      return value.kind === "person" && task.owner.includes(value.id)
    case "creator":
      return value.kind === "person" && task.creator === value.id
    case "subscribers":
      return value.kind === "person" && task.subscribers.includes(value.id)
    case "tags":
      return task.tags.includes(text)
    case "description":
      return task.title.toLowerCase().includes(text.toLowerCase())
    case "priority":
      return task.priority === text
    case "progress":
      return task.progress === text
    case "status":
      return task.status === text
    case "category":
      return task.category === text
    default:
      return false
  }
}

/** The tasks a query finds: every token, and the words typed, must match. */
function search(tokens: Array<Token>, text: string) {
  const words = text.trim()
  if (!tokens.length && !words) return null
  return TASKS.filter(
    (task) =>
      tokens.every((token) =>
        token.kind === "value"
          ? valueMatches(task, token.value)
          : !token.values.length ||
            token.values.some((v) =>
              fieldMatches(task, fieldOf(token.field), v)
            )
      ) &&
      (!words ||
        words
          .split(/\s+/)
          .every(
            (word) =>
              hits(task.title, word) || task.tags.some((t) => hits(t, word))
          ))
  )
}

// ── Pieces ────────────────────────────────────────────────────────────────

function Avatar({ who, size = 24 }: { who: Person; size?: number }) {
  if (who.photo)
    return (
      <img
        className="ps-avatar"
        src={`/work/powersearch/people/${who.photo}.webp`}
        width={size}
        height={size}
        alt=""
        draggable={false}
      />
    )
  return (
    <span
      className="ps-avatar"
      data-group
      style={{ background: who.group, width: size, height: size }}
      aria-hidden
    >
      {who.name[0]}
    </span>
  )
}

function Row({
  item,
  q,
  active,
  onPick,
  column,
  row,
}: {
  item: Item
  q: string
  active: boolean
  onPick: (item: Item) => void
  column: number
  row: number
}) {
  const common = {
    type: "button" as const,
    "data-ps-item": keyOf(item),
    "data-col": column,
    "data-row": row,
    "data-active": active || undefined,
    // (Keeps the field's focus: the typeahead is chosen from, not tabbed to.)
    onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
    onClick: () => onPick(item),
    tabIndex: -1,
  }
  if (item.kind === "plain")
    return (
      <button {...common} className="ps-row ps-tag" data-plain>
        <TbSearch aria-hidden className="ps-glyph" />
        <span className="ps-label">“{item.text}”</span>
      </button>
    )
  if (item.kind === "more")
    return (
      <button {...common} className="ps-row ps-more">
        View all…
      </button>
    )
  if (item.kind === "fieldname" || item.kind === "option")
    return (
      <button {...common} className="ps-row ps-flat">
        <Hi
          text={item.kind === "option" ? item.text : fieldOf(item.field).name}
          q={item.kind === "option" ? q : ""}
        />
      </button>
    )
  if (item.kind === "tag")
    return (
      <button {...common} className="ps-row ps-tag">
        <TbTag aria-hidden className="ps-glyph" />
        <span className="ps-label">
          <Hi text={item.tag} q={q} />
        </span>
      </button>
    )
  if (item.kind === "describe")
    return (
      <button {...common} className="ps-row ps-pair">
        <TbFileText aria-hidden className="ps-glyph" />
        <span className="ps-text">
          <span className="ps-label">
            <b>Description</b> has <b>“{item.text}”</b>
          </span>
          <span className="ps-line">Field</span>
        </span>
      </button>
    )
  if (item.kind === "field") {
    const field = fieldOf(item.field)
    return (
      <button {...common} className="ps-row ps-pair">
        <TbBolt aria-hidden className="ps-glyph" />
        <span className="ps-text">
          <span className="ps-label">
            <Hi text={field.name} q={q} /> {field.op}…
          </span>
          <span className="ps-line">Field</span>
        </span>
      </button>
    )
  }
  if (item.kind === "recent") {
    const { recent } = item
    const field = fieldOf(recent.field)
    const who = recent.person ? personOf(recent.person) : undefined
    return (
      <button {...common} className="ps-row ps-pair" data-whole>
        {/* (A recent search with a person in it has their picture in place
            of the glyph: the file's "if blended result has avatar, then use
            avatar in place of glyph".) */}
        {who ? (
          <Avatar who={who} />
        ) : (
          <TbHistory aria-hidden className="ps-glyph" />
        )}
        <span className="ps-text">
          <span className="ps-label">
            <b>
              <Hi text={field.name} q={q} />
            </b>{" "}
            {field.op}{" "}
            <b>
              <Hi text={recent.value} q={q} />
            </b>
          </span>
          <span className="ps-line">Recent</span>
        </span>
      </button>
    )
  }
  const who = personOf(item.id) as Person
  return (
    <button {...common} className="ps-row ps-pair">
      <Avatar who={who} />
      <span className="ps-text">
        <span className="ps-label">
          <Hi text={who.name} q={q} />
        </span>
        <span className="ps-line">{who.line}</span>
      </span>
    </button>
  )
}

/** A result still loading: a shimmering block in its row's shape. */
function Skeleton({ item }: { item: Item }) {
  const short =
    item.kind === "tag" || item.kind === "more" || item.kind === "plain"
  return (
    <span
      className="ps-row ps-skel"
      data-short={short || undefined}
      aria-hidden
    >
      <i />
      <span>
        <b />
        {!short && <b />}
      </span>
    </span>
  )
}

function TokenView({ token, last }: { token: Token; last: boolean }) {
  if (token.kind === "value") {
    const who =
      token.value.kind === "person" ? personOf(token.value.id) : undefined
    return (
      <span className="ps-token" data-closed>
        <span className="ps-seg" data-ps-seg>
          {who ? (
            <Avatar who={who} size={20} />
          ) : (
            <TbTag aria-hidden className="ps-seg-glyph" />
          )}
          {label(token.value)}
        </span>
      </span>
    )
  }
  const field = fieldOf(token.field)
  return (
    <span
      className="ps-token"
      data-closed={!token.open || undefined}
      data-open={(token.open && last) || undefined}
      data-ps-token={token.field}
    >
      <span className="ps-seg">{field.name}</span>
      <span className="ps-seg">{field.op}</span>
      {token.values.map((value) => {
        const who = value.kind === "person" ? personOf(value.id) : undefined
        return (
          <span key={label(value)} className="ps-seg" data-value>
            {who ? (
              <Avatar who={who} size={20} />
            ) : value.kind === "tag" ? (
              <TbTag aria-hidden className="ps-seg-glyph" />
            ) : (
              <TbCircleDot aria-hidden className="ps-seg-glyph" />
            )}
            {label(value)}
          </span>
        )
      })}
    </span>
  )
}

const PRIORITY: Record<string, string> = {
  Critical: "#fa383e",
  High: "#f7923b",
  Medium: "#1877f2",
  Low: "#8d949e",
  Wishlist: "#bcc0c4",
}

function Results({ found }: { found: Array<Task> | null }) {
  const count = found?.length ?? 0
  return (
    <section className="ps-results" aria-label="Search results">
      <header>
        <h3>Search Results</h3>
        <p>
          {count} {count === 1 ? "result" : "results"} (in{" "}
          {found ? (0.02 + count * 0.003).toFixed(2) : "0"} seconds)
        </p>
      </header>
      <div className="ps-card" data-ps-results>
        {found === null ? (
          <p className="ps-empty">
            Search tasks by a person, a tag, or any of their fields.
          </p>
        ) : found.length === 0 ? (
          <p className="ps-empty">No tasks match this search.</p>
        ) : (
          <ul>
            {found.map((task) => (
              <li key={task.id} data-ps-task={task.id}>
                <span className="ps-task-id">T{task.id}</span>
                <span className="ps-task-title">{task.title}</span>
                <span className="ps-task-tags">
                  {task.tags.slice(0, 2).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </span>
                <span className="ps-task-who">
                  {task.owner.map((id) => {
                    const who = personOf(id)
                    return who ? <Avatar key={id} who={who} size={20} /> : null
                  })}
                </span>
                <span className="ps-task-pri">
                  <i style={{ background: PRIORITY[task.priority] }} />
                  {task.priority}
                </span>
                <span className="ps-task-status" data-status={task.status}>
                  {task.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

// ── PowerSearch ───────────────────────────────────────────────────────────

// How long the skeletons show before the first result, and between one
// result and the next, as they render one at a time (ms).
const FIRST = 220
const EACH = 45

/**
 * Its look: the file's spec frames ("classic"), or the later pass on its
 * page "Geodesify", in Facebook's newer look: a taller field, "Power search
 * everything…", the words typed offered first as plain text, matches
 * highlighted in reverse (the frames' own question: "Do we reverse
 * highlight for tags, groups, everything else?"), and the Fields column
 * titled "Search by…".
 */
export type Look = "classic" | "geodesic"

export function PowerSearch({
  start = {},
  look = "classic",
}: {
  start?: Start
  look?: Look
}) {
  const [tokens, setTokens] = useState<Array<Token>>(start.tokens ?? [])
  const [draft, setDraft] = useState(start.draft ?? "")
  const [open, setOpen] = useState(start.open ?? false)
  const [active, setActive] = useState<[number, number] | null>(
    start.active ?? null
  )
  const [more, setMore] = useState<Set<string>>(new Set())
  // The search that was run, which the results show: it runs when a token
  // closes, a whole search is chosen, or Enter is pressed in the field.
  const [ran, setRan] = useState<{ tokens: Array<Token>; text: string }>(
    () => ({
      tokens: (start.tokens ?? []).filter((t) => t.kind === "value" || !t.open),
      text: "",
    })
  )
  const [saved, setSaved] = useState(false)
  // A comma was typed after a value: what is typed now is another value for
  // the same token, until one is chosen.
  const [adding, setAdding] = useState(
    Boolean(start.draft && openField(start.tokens ?? [])?.values.length)
  )
  // How many results have rendered since the last keystroke (all of them,
  // once loaded); a figure that starts with something typed starts loaded.
  const [shown, setShown] = useState(Infinity)
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const thumb = useScrollThumb(root)

  const columns = useMemo(
    () => columnsOf(tokens, draft, more, look),
    [tokens, draft, more, look]
  )
  const found = useMemo(() => search(ran.tokens, ran.text), [ran])
  const q = draft.trim()

  // Results render one at a time after each keystroke, top to bottom.
  const loadKey = `${tokens.length}:${openField(tokens)?.values.length ?? -1}:${draft}`
  const firstKey = useRef(loadKey)
  useEffect(() => {
    if (firstKey.current === loadKey) return
    firstKey.current = loadKey
    if (!q || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(Infinity)
      return
    }
    setShown(0)
    let n = 0
    let timer = window.setTimeout(function next() {
      n += 1
      setShown(n)
      if (n < 40) timer = window.setTimeout(next, EACH)
      else setShown(Infinity)
    }, FIRST)
    return () => window.clearTimeout(timer)
  }, [loadKey, q])

  // A press outside the search closes the typeahead (and any open token).
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (
        !root.current?.querySelector(".ps-search")?.contains(e.target as Node)
      )
        close()
    }
    document.addEventListener("pointerdown", away)
    return () => document.removeEventListener("pointerdown", away)
  })

  const run = (next: Array<Token>, text = "") =>
    setRan({
      tokens: next.filter(
        (t) => t.kind === "value" || !t.open || t.values.length
      ),
      text,
    })

  /** Closes the field token still taking values, and runs the search. */
  const seal = (list = tokens) => {
    const last = list.at(-1)
    if (last?.kind === "field" && last.open) {
      const next = last.values.length
        ? [...list.slice(0, -1), { ...last, open: false }]
        : list.slice(0, -1)
      setTokens(next)
      run(next)
      return next
    }
    return list
  }

  const close = () => {
    setAdding(false)
    setOpen(false)
    setActive(null)
    setMore(new Set())
    seal()
  }

  const pick = (item: Item) => {
    setActive(null)
    setAdding(false)
    if (item.kind === "more") {
      setMore((m) => new Set(m).add(item.column))
      return
    }
    if (item.kind === "plain") {
      // The words searched as they are, as Enter in the field does.
      run(seal(), item.text)
      setOpen(false)
      return
    }
    const field = openField(tokens)
    let next = tokens
    if (item.kind === "field" || item.kind === "fieldname") {
      // A new token, "{Field} {Operator}", ready for its value; one begun
      // and left without a value is replaced.
      const base = seal(
        field && !field.values.length ? tokens.slice(0, -1) : tokens
      )
      next = [
        ...base,
        { kind: "field", field: item.field, values: [], open: true },
      ]
      setTokens(next)
    } else if (item.kind === "recent") {
      const recent = item.recent
      const value: Value = recent.person
        ? { kind: "person", id: recent.person }
        : fieldOf(recent.field).takes === "tags"
          ? { kind: "tag", tag: recent.value }
          : { kind: "text", text: recent.value }
      next = [
        ...seal(),
        { kind: "field", field: recent.field, values: [value], open: false },
      ]
      setTokens(next)
      run(next)
    } else {
      const value: Value =
        item.kind === "who"
          ? { kind: "person", id: item.id }
          : item.kind === "tag"
            ? { kind: "tag", tag: item.tag }
            : { kind: "text", text: item.text }
      if (field) {
        const spec = fieldOf(field.field)
        const values = field.values.some((v) => same(v, value))
          ? field.values
          : [...field.values, value]
        // One value closes a field that takes one; a field that takes several
        // stays open for a comma and another ("token still open").
        next = [...tokens.slice(0, -1), { ...field, values, open: spec.many }]
        setTokens(next)
        if (!spec.many) run(next)
      } else {
        next = [...tokens, { kind: "value", value }]
        setTokens(next)
        run(next)
      }
    }
    setDraft("")
    if (input.current) input.current.value = ""
    setMore(new Set())
    setOpen(true)
  }

  // What is typed. Read from the field's own `input` event, which a demo
  // cursor's typing sends too (React's handler does not hear a value set
  // from script).
  const onType = (value: string) => {
    setOpen(true)
    setActive(null)
    const field = openField(tokens)
    // (While adding, a comma typed again is the same request.)
    if (adding && value.startsWith(",")) value = value.slice(1).trimStart()
    if (field?.values.length && !adding) {
      // A comma asks for another value; a space closes the token; anything
      // else closes it and begins a new search.
      if (value.startsWith(",")) {
        value = value.slice(1).trimStart()
        setAdding(true)
      } else if (value === " ") {
        seal()
        value = ""
      } else if (value) {
        seal()
      }
      if (input.current && input.current.value !== value)
        input.current.value = value
    }
    setDraft(value)
  }
  const typeRef = useRef(onType)
  typeRef.current = onType
  useEffect(() => {
    const el = input.current
    if (!el) return
    const heard = () => typeRef.current(el.value)
    el.addEventListener("input", heard)
    return () => el.removeEventListener("input", heard)
  }, [])

  const flat = columns.map((c) =>
    c.items.filter((_, row) => c.fixed || row < shown)
  )

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault()
      close()
      return
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      setOpen(true)
      const down = e.key === "ArrowDown"
      if (!active) {
        const col = flat.findIndex((c) => c.length)
        if (col >= 0) setActive([col, down ? 0 : flat[col].length - 1])
        return
      }
      const [col, row] = active
      const rows = flat[col]?.length ?? 0
      const nextRow = row + (down ? 1 : -1)
      setActive(nextRow < 0 || nextRow >= rows ? null : [col, nextRow])
      return
    }
    if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && active) {
      e.preventDefault()
      const step = e.key === "ArrowRight" ? 1 : -1
      let col = active[0]
      // (The next column with something in it, either way round.)
      for (const _ of flat) {
        col = (col + step + flat.length) % flat.length
        if (flat[col].length) break
      }
      setActive([col, Math.min(active[1], flat[col].length - 1)])
      return
    }
    if (e.key === "Enter") {
      e.preventDefault()
      const item = active ? flat[active[0]]?.[active[1]] : undefined
      if (item) pick(item)
      else {
        // Enter in the field: closes the typeahead and searches.
        const next = seal()
        run(next, draft)
        setOpen(false)
        setActive(null)
      }
      return
    }
    if (e.key === "Backspace" && !draft && tokens.length) {
      // One delete de-tokenizes the last token (its last value, or the field
      // itself); a second deletes a character, as text.
      e.preventDefault()
      const last = tokens.at(-1) as Token
      let text: string
      let next: Array<Token>
      if (last.kind === "value") {
        text = label(last.value)
        next = tokens.slice(0, -1)
      } else if (last.values.length) {
        text = label(last.values.at(-1) as Value)
        next = [
          ...tokens.slice(0, -1),
          { ...last, values: last.values.slice(0, -1), open: true },
        ]
      } else {
        text = fieldOf(last.field).name
        next = tokens.slice(0, -1)
      }
      setTokens(next)
      run(next)
      setDraft(text)
      if (input.current) input.current.value = text
      setOpen(true)
    }
  }

  const clear = () => {
    setAdding(false)
    setTokens([])
    setDraft("")
    if (input.current) input.current.value = ""
    run([])
    setActive(null)
  }

  const hasClosed = tokens.length > 0 && !openField(tokens)
  const empty = !tokens.length && !draft
  const placeholder = empty
    ? look === "geodesic"
      ? "Power search everything…"
      : "Search…"
    : undefined

  return (
    <div ref={root} className="ps" data-ps-root data-look={look}>
      <div className="ps-page">
        <div className="ps-search" data-open={open || undefined}>
          {/* (The whole field takes a press, as an input does: the tokens are
              part of it.) */}
          <div
            className="ps-field"
            data-ps-field
            onMouseDown={(e) => {
              if (e.target !== input.current) e.preventDefault()
              input.current?.focus()
              setOpen(true)
            }}
            onClick={() => setOpen(true)}
          >
            <div className="ps-tokens">
              {tokens.map((token, i) => (
                <TokenView
                  key={i}
                  token={token}
                  last={i === tokens.length - 1}
                />
              ))}
              {/* (A comma typed after a value: the next value is for the same
                  token.) */}
              {adding && <span className="ps-comma">,</span>}
              <input
                ref={input}
                className="ps-input"
                defaultValue={start.draft}
                placeholder={placeholder}
                aria-label="Search"
                aria-expanded={open}
                autoComplete="off"
                spellCheck={false}
                onFocus={() => setOpen(true)}
                onKeyDown={onKey}
              />
            </div>
            <span className="ps-actions">
              {hasClosed && (
                <button
                  type="button"
                  className="ps-link"
                  data-ps-clear
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.stopPropagation()
                    clear()
                  }}
                >
                  Clear
                </button>
              )}
              {/* (Save as soon as there is anything to save.) */}
              {!empty && (
                <button
                  type="button"
                  className="ps-link"
                  data-ps-save
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.stopPropagation()
                    setSaved(true)
                    window.setTimeout(() => setSaved(false), 1400)
                  }}
                >
                  {saved ? "Saved" : "Save"}
                </button>
              )}
              <TbSearch aria-hidden className="ps-mag" />
            </span>
          </div>
          {open && (
            <div className="ps-ahead" data-ps-ahead>
              {columns.map((column, c) => (
                <div
                  key={column.id}
                  className="ps-col"
                  data-ps-col={column.id}
                  data-titled={column.title ? "" : undefined}
                >
                  {column.title && <h4>{column.title}</h4>}
                  {column.items.map((item, row) =>
                    column.fixed || row < shown ? (
                      <Row
                        key={keyOf(item)}
                        item={item}
                        q={q}
                        column={c}
                        row={row}
                        active={active?.[0] === c && active[1] === row}
                        onPick={pick}
                      />
                    ) : (
                      <Skeleton key={keyOf(item)} item={item} />
                    )
                  )}
                  {column.items.length === 0 && column.id !== "blended" && (
                    <p className="ps-none">No matches</p>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="ps-esc"
                data-ps-esc
                aria-label="Close the typeahead"
                onMouseDown={(e) => e.preventDefault()}
                onClick={close}
              >
                esc
              </button>
            </div>
          )}
        </div>
        <Results found={found} />
      </div>
      <i ref={thumb} className="scroll-thumb" aria-hidden />
    </div>
  )
}
