import { useEffect, useMemo, useRef, useState } from "react"
import {
  TbBell,
  TbCheck,
  TbChevronRight,
  TbCircleChevronRight,
  TbGripVertical,
  TbLayoutSidebarLeftExpand,
  TbLink,
  TbMinus,
  TbPlus,
  TbSearch,
  TbSortDescending,
  TbTrashFilled,
  TbX,
} from "react-icons/tb"
import {
  ACTIVITY,
  STICKERS,
  SUGGESTED,
  TRAY,
  UPLOADS,
} from "@/components/work/stickers/data"
import type { Sticker } from "@/components/work/stickers/data"

// /work/stickers: the Sticker Tool, a working copy of the Figma file's last
// round (Sticker Tool, "sticker-tool--rd-3", 1366 by 768), in HTML and CSS
// (`.stk-*` in src/sticker-tool.css). One small state draws every frame of
// that round: the catalog with rows that expand, the Tray Preview beside
// it, the details panel and its four tabs, the two bulk edits, and the
// upload dialog from blank to grouped. A figure starts it in the state its
// chapter is about (`start`), and everything in it can be pressed.
//
// What is the file's and what is not: the layout, sizes, colors, words, and
// sticker art are the file's (its helper lines are placeholder Latin, kept
// as they are). The file sets its type in Roboto, which the tool alone uses
// (@fontsource-variable/roboto, loaded only where it is drawn). Most of the
// file's icons are a placeholder glyph, a figure in a
// circle (`Placeholder`), kept; the plain ones (chevrons, the grip, the
// cross) are Tabler's; the four at the top of the rail are the file's
// own, from its first round. The photos the file uses for the signed-in person
// and the two people in Activity are left out: initials stand in.

export type Tab = "assets" | "gks" | "collections" | "activity"
export type Modal = "gks" | "status" | "upload" | null

export type Start = {
  preview?: boolean
  /** A sticker's name: its details open. */
  details?: string
  tab?: Tab
  modal?: Modal
  checked?: Array<string>
  open?: Array<string>
  /** The file's example search, "Tag includes heart". */
  filter?: boolean
}

type Upload = {
  key: number
  img: string
  loaded: boolean
  name: string
  label: string
  group: number
  tap: number
}

/** The file's placeholder icon: a figure in a circle. */
function Placeholder({ size = 16 }: { size?: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="currentColor"
      className="shrink-0"
    >
      <path
        fillRule="evenodd"
        d="M15.601 6.99 12 7.728V10.5l.994 5.918a.5.5 0 0 1-.494.582h-.227a.5.5 0 0 1-.484-.37l-1.393-5.197v-.001c-.072-.272-.321-.294-.396-.294-.074 0-.323.022-.395.294L8.211 16.63a.5.5 0 0 1-.483.37H7.5a.5.5 0 0 1-.493-.582l1-6-.006-2.691L4.4 6.99a.5.5 0 0 1 .201-.98l4.268.875c.368.077.748.115 1.127.115h.009c.379 0 .759-.038 1.127-.114L15.4 6.01a.5.5 0 0 1 .201.98M10 3c.561 0 1.161.394 1.161 1.5 0 .869-.489 1.5-1.161 1.5-.671 0-1.16-.631-1.16-1.5C8.84 3.394 9.44 3 10 3m0-3C4.487 0 0 4.486 0 10c0 5.513 4.487 10 10 10 5.514 0 10-4.487 10-10 0-5.514-4.486-10-10-10"
      />
    </svg>
  )
}

/** A token: a gatekeeper, a collection, a tag. */
function Token({
  children,
  onRemove,
  onClick,
}: {
  children: React.ReactNode
  onRemove?: () => void
  onClick?: () => void
}) {
  return (
    <span className="stk-tok" onClick={onClick} data-press={onClick && ""}>
      <span className="truncate">{children}</span>
      {onRemove && (
        <button
          type="button"
          aria-label="Remove"
          className="stk-tok-x"
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
        >
          <TbX size={14} />
        </button>
      )}
    </span>
  )
}

function Switch({
  on,
  onChange,
  label,
}: {
  on: boolean
  onChange: () => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      data-switch
      className="stk-switch"
      onClick={(e) => {
        e.stopPropagation()
        onChange()
      }}
    />
  )
}

function Check({
  state,
  onChange,
  label,
}: {
  state: boolean | "some"
  onChange: () => void
  label: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={state === "some" ? "mixed" : state}
      aria-label={label}
      data-check
      className="stk-check"
      onClick={(e) => {
        e.stopPropagation()
        onChange()
      }}
    >
      {state === "some" ? (
        <TbMinus size={14} />
      ) : state ? (
        <TbCheck size={16} />
      ) : null}
    </button>
  )
}

/** Initials where the file has a person's photo. */
function Person({ name, size = 24 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden
      className="stk-person"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {name
        .split(" ")
        .map((part) => part[0])
        .join("")}
    </span>
  )
}

// Things that are dragged to a new place (the tray's stickers, the upload
// dialog's rows) sit in slots, a grid or a list. As in the file's "Dragging"
// frames, the one picked up floats under the pointer, the others stay put,
// and a blue line shows where it would land. A visitor drags with the
// pointer; the demo cursor drags by `demo-drag` events, which carry the
// slot it has got to, fractions included, as they do for the docs' grips.
type Slots = { cols: number; px: number; py: number }
type Drag = { id: string; from: number; to: number; x: number; y: number }

function useReorder(
  order: Array<string>,
  slots: Slots,
  drop: (id: string, to: number) => void,
  /** The box the slots are in, and whether a drag has just ended (a click
      that follows a pointer's release is not a press on the thing): the
      caller's own refs. */
  box: React.RefObject<HTMLDivElement | null>,
  dragged: React.RefObject<boolean>,
  /** Whether the box is on the page (the tray is, only while it is open). */
  there: boolean
) {
  const [drag, setDrag] = useState<Drag | null>(null)
  const live = useRef({ order, drop, drag })
  useEffect(() => {
    live.current = { order, drop, drag }
  })

  const place = (i: number) => ({
    x: (i % slots.cols) * slots.px,
    y: Math.floor(i / slots.cols) * slots.py,
  })

  useEffect(() => {
    const el = box.current
    if (!el) return
    let settle = 0
    const finish = () => {
      const now = live.current.drag
      if (now && now.to !== now.from) live.current.drop(now.id, now.to)
      setDrag(null)
    }
    const onDemo = (e: Event) => {
      const item = (e.target as Element).closest<HTMLElement>("[data-slot]")
      const id = item?.dataset.slot
      if (!id) return
      const { order: ids, drag: now } = live.current
      const from = now?.id === id ? now.from : ids.indexOf(id)
      const v = Math.max(
        0,
        Math.min(ids.length - 1, (e as CustomEvent<number>).detail)
      )
      const a = place(Math.floor(v))
      const b = place(Math.ceil(v))
      const t = v - Math.floor(v)
      setDrag({
        id,
        from,
        to: Math.round(v),
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      })
      // The events stop when the cursor lets go.
      window.clearTimeout(settle)
      settle = window.setTimeout(finish, 180)
    }
    el.addEventListener("demo-drag", onDemo)
    return () => {
      el.removeEventListener("demo-drag", onDemo)
      window.clearTimeout(settle)
    }
    // (The slots are constants of the thing drawn.)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [there])

  // A visitor's own drag, from where they took hold of the thing.
  const grab = (id: string) => (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || !e.isTrusted) return
    const el = box.current
    if (!el) return
    const from = order.indexOf(id)
    const start = { x: e.clientX, y: e.clientY }
    const home = place(from)
    let moving = false
    const move = (ev: PointerEvent) => {
      const k = el.getBoundingClientRect().width / el.offsetWidth || 1
      const dx = (ev.clientX - start.x) / k
      const dy = (ev.clientY - start.y) / k
      if (!moving && Math.hypot(dx, dy) < 5) return
      moving = true
      const x = home.x + dx
      const y = home.y + dy
      const col = Math.max(
        0,
        Math.min(slots.cols - 1, Math.round(x / slots.px))
      )
      const row = Math.max(0, Math.round(y / slots.py))
      const to = Math.min(order.length - 1, row * slots.cols + col)
      setDrag({ id, from, to, x, y })
    }
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      if (!moving) return
      dragged.current = true
      window.setTimeout(() => (dragged.current = false), 0)
      const now = live.current.drag
      if (now && now.to !== now.from) live.current.drop(now.id, now.to)
      setDrag(null)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  /** Where the blue line goes while something is held. */
  const line =
    drag && drag.to !== drag.from
      ? (() => {
          const at = place(drag.to)
          const after = drag.to > drag.from
          return slots.cols > 1
            ? { x: at.x + (after ? slots.px - 8 : -8), y: at.y }
            : { x: 0, y: at.y + (after ? slots.py : 0) }
        })()
      : null

  const item = (id: string) => {
    const i = order.indexOf(id)
    const held = drag?.id === id
    const at = held ? drag : place(i)
    return {
      "data-slot": id,
      "data-held": held || undefined,
      "aria-valuenow": i,
      onPointerDown: grab(id),
      style: { transform: `translate(${at.x}px, ${at.y}px)` },
    }
  }

  return { item, line, drag }
}

/** Moves one name to a new place in a list. */
function moved(list: Array<string>, id: string, to: number) {
  const next = list.filter((x) => x !== id)
  next.splice(to, 0, id)
  return next
}

const round3 = (n: number) => Math.round(n * 1000) / 1000
// (Typed fields are heard by the tool's own `input` listener.)
const noop = () => {}

export function StickerTool({ start = {} }: { start?: Start }) {
  const [stickers, setStickers] = useState<Record<string, Sticker>>(() =>
    Object.fromEntries(STICKERS.map((s) => [s.name, s]))
  )
  const [order, setOrder] = useState(TRAY)
  const [preview, setPreview] = useState(start.preview ?? false)
  const [open, setOpen] = useState(() => new Set(start.open ?? []))
  const [checked, setChecked] = useState(() => new Set(start.checked ?? []))
  const [details, setDetails] = useState<string | null>(start.details ?? null)
  const [tab, setTab] = useState<Tab>(start.tab ?? "assets")
  const [modal, setModal] = useState<Modal>(start.modal ?? null)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState(start.filter ?? false)
  const [scrolled, setScrolled] = useState(false)
  // The bulk dialogs' own choices, until applied.
  const [bulkGks, setBulkGks] = useState<Array<string>>([])
  const [bulkOff, setBulkOff] = useState(false)
  const [uploads, setUploads] = useState<Array<Upload>>([])
  const taken = useRef(0)

  const patch = (name: string, change: Partial<Sticker>) =>
    setStickers((all) => ({ ...all, [name]: { ...all[name], ...change } }))

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return order.filter((name) => {
      const s = stickers[name]
      if (filter && !s.tags.includes("heart")) return false
      return (
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.id.includes(q) ||
        s.tags.some((tag) => tag.includes(q))
      )
    })
  }, [order, stickers, query, filter])

  // A sticker dropped in a new place in the tray takes an order between its
  // new neighbors, as the old tool's hand-typed indexes were squeezed in.
  const reorder = (name: string, to: number) => {
    const next = moved(order, name, to)
    const before = to > 0 ? stickers[next[to - 1]].order : null
    const after = to < next.length - 1 ? stickers[next[to + 1]].order : null
    setOrder(next)
    patch(name, {
      order:
        before === null
          ? round3((after ?? 1) - 1)
          : after === null
            ? round3(before + 1)
            : round3((before + after) / 2),
    })
  }
  const trayBox = useRef<HTMLDivElement>(null)
  const trayDragged = useRef(false)
  const tray = useReorder(
    order,
    { cols: 3, px: 98, py: 98 },
    reorder,
    trayBox,
    trayDragged,
    preview
  )

  const select = (name: string) => {
    if (trayDragged.current) return
    setDetails(name)
    setTab("assets")
    setOpen((now) => new Set(now).add(name))
  }

  const flip = (set: Set<string>, name: string) => {
    const next = new Set(set)
    if (next.has(name)) next.delete(name)
    else next.add(name)
    return next
  }

  const some = checked.size > 0
  const all = shown.length > 0 && shown.every((name) => checked.has(name))

  const openBulk = (which: "gks" | "status") => {
    if (!some) return
    setBulkGks([...new Set([...checked].flatMap((name) => stickers[name].gks))])
    setBulkOff(false)
    setModal(which)
  }
  const applyBulk = () => {
    setStickers((now) => {
      const next = { ...now }
      for (const name of checked) {
        next[name] =
          modal === "gks"
            ? { ...next[name], gks: bulkGks }
            : { ...next[name], active: bulkOff ? false : next[name].active }
      }
      return next
    })
    setChecked(new Set())
    setModal(null)
  }

  // The upload dialog: a file chosen is a row that loads for a moment, then
  // shows its sticker. (Nothing is uploaded: the next of the file's four
  // example stickers is taken.)
  const choose = () => {
    const key = taken.current++
    const pick = UPLOADS[key % UPLOADS.length]
    setUploads((rows) => [
      ...rows,
      {
        key,
        img: pick.img,
        loaded: false,
        name: "",
        label: "",
        group: 0,
        tap: 0,
      },
    ])
    window.setTimeout(
      () =>
        setUploads((rows) =>
          rows.map((row) => (row.key === key ? { ...row, loaded: true } : row))
        ),
      900
    )
  }
  const closeUpload = () => {
    setModal(null)
    setUploads([])
    taken.current = 0
  }
  const uploadOrder = uploads.map((row) => String(row.key))
  const pileBox = useRef<HTMLDivElement>(null)
  const pileDragged = useRef(false)
  const pile = useReorder(
    uploadOrder,
    { cols: 1, px: 0, py: 112 },
    (id, to) =>
      setUploads((rows) => {
        const next = moved(uploadOrder, id, to)
        return next.map((key) => rows.find((row) => String(row.key) === key)!)
      }),
    pileBox,
    pileDragged,
    uploads.length > 0
  )
  // Rows that share a group order are one sticker's tap variants: each
  // group wears a color down its left edge, in the order the groups come.
  const groups = [...new Set(uploads.map((row) => row.group))].sort(
    (a, b) => a - b
  )

  const one = details ? stickers[details] : null

  // The demo cursor types by setting a field's value and saying so with an
  // `input` event, which React's own handlers do not hear: the fields that
  // do something as they are typed in are listened to here instead.
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = root.current
    if (!el) return
    const onInput = (e: Event) => {
      const field = e.target
      if (!(field instanceof HTMLInputElement)) return
      if (field.closest("[data-search]")) return setQuery(field.value)
      const key = field.closest<HTMLElement>("[data-slot]")?.dataset.slot
      const what = field.dataset.field
      if (key === undefined || !what) return
      setUploads((rows) =>
        rows.map((row) =>
          String(row.key) === key
            ? {
                ...row,
                [what]:
                  what === "group" || what === "tap"
                    ? Number(field.value) || 0
                    : field.value,
              }
            : row
        )
      )
    }
    el.addEventListener("input", onInput)
    return () => el.removeEventListener("input", onInput)
  }, [])

  return (
    <div
      ref={root}
      className="stk"
      data-preview={preview || undefined}
      data-details={details ? "" : undefined}
    >
      {/* The rail. */}
      <nav aria-label="Tools" className="stk-rail">
        <svg aria-hidden width="32" height="32" viewBox="0 0 30 30">
          <path
            fill="#4267B2"
            fillRule="evenodd"
            d="M25.108 0H4.891C2.194 0 0 2.194 0 4.892V25.108C0 27.806 2.194 30 4.891 30H16V18H12V14H16V10.604C16 6.735 18.366 4.965 21.822 4.965C23.477 4.965 24.585 5.096 25 5.15V9H22.839C20.959 9 20 9.893 20 11.201V14H24.493L23.91 18H20V30H25.108C27.805 30 30 27.806 30 25.108V4.892C30 2.194 27.805 0 25.108 0"
          />
        </svg>
        {/* The rail's four tools, as the file's first round draws them
            (Leo, 2026-12-02: "these are the correct icons for the top of
            the left nav bar"; the last round has a placeholder glyph in
            three of the four places): a dashboard, the stickers, which is
            where this is, and a star, then, under the rule, a plus ("plus
            icon goes after divider", in place of the placeholder that
            was there). The shapes are the file's own, exported from it. */}
        <span className="stk-rail-btn">
          <svg
            aria-hidden
            width="20"
            height="20"
            viewBox="0 0 20 20"
            className="text-[#444950]"
          >
            <g fill="currentColor" fillRule="evenodd" clipRule="evenodd">
              <path d="M10 0C4.478 0 0 4.478 0 10C0 15.522 4.478 20 10 20C15.522 20 20 15.522 20 10C20 4.478 15.522 0 10 0ZM10 1C14.963 1 19 5.037 19 10C19 14.963 14.963 19 10 19C5.037 19 1 14.963 1 10C1 5.037 5.037 1 10 1Z" />
              <path d="M8.11119 7.13855L10.9192 9.08055C11.5192 9.49555 11.6702 10.3195 11.2552 10.9185C10.8402 11.5195 10.0162 11.6695 9.41619 11.2545C9.28219 11.1615 9.16919 11.0445 9.08119 10.9185L7.13819 8.11155C6.91919 7.79355 6.99919 7.35855 7.31619 7.13855C7.56119 6.96855 7.87919 6.97955 8.11119 7.13855" />
              <path d="M10.875 3C10.875 3.483 10.483 3.875 10 3.875C9.517 3.875 9.125 3.483 9.125 3C9.125 2.517 9.517 2.125 10 2.125C10.483 2.125 10.875 2.517 10.875 3" />
              <path d="M17 10.875C16.517 10.875 16.125 10.483 16.125 10C16.125 9.517 16.517 9.125 17 9.125C17.483 9.125 17.875 9.517 17.875 10C17.875 10.483 17.483 10.875 17 10.875" />
              <path d="M3 10.875C2.517 10.875 2.125 10.483 2.125 10C2.125 9.517 2.517 9.125 3 9.125C3.483 9.125 3.875 9.517 3.875 10C3.875 10.483 3.483 10.875 3 10.875" />
              <path d="M15.5687 5.66879C15.2267 6.01079 14.6727 6.01079 14.3317 5.66879C13.9897 5.32679 13.9897 4.77279 14.3317 4.43179C14.6727 4.08979 15.2267 4.08979 15.5687 4.43179C15.9107 4.77279 15.9107 5.32679 15.5687 5.66879" />
              <path d="M4.4313 5.66879C4.0893 5.32679 4.0893 4.77279 4.4313 4.43179C4.7733 4.08979 5.3273 4.08979 5.6683 4.43179C6.0103 4.77279 6.0103 5.32679 5.6683 5.66879C5.3273 6.01079 4.7733 6.01079 4.4313 5.66879" />
            </g>
            <path d="M1.5 14.4995H18.5" stroke="currentColor" />
          </svg>
        </span>
        <span className="stk-rail-btn" data-current>
          <svg aria-hidden width="20" height="20" viewBox="0 0 20 20">
            <g fill="#1877F2" fillRule="evenodd">
              <path
                transform="translate(0.94 0)"
                d="M8.939 15.499a.6.6 0 0 1-.164-.021c-1.734-.466-3.091-1.448-3.723-2.691-.134-.266-.009-.579.281-.701.291-.125.634-.009.767.256.492.969 1.587 1.742 3.003 2.123.306.082.481.375.391.655-.074.231-.305.379-.555.379M3.999 7.999a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0m9.5-3.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3m-3.189 11.754c.141-2.943 2.567-6.509 5.408-7.95 1.545-.783 2.343-1.907 2.409-3.336l-.304-1.758C17.645 2.177 17.079 1.28 16.229.686 15.398.103 14.394-.118 13.398.059L3.159 1.895C1.083 2.266-.308 4.284.058 6.395l1.803 10.393c.179 1.033.745 1.93 1.595 2.524.644.452 1.393.687 2.161.687.222 0 .446-.02.67-.06l1.031-.184c1.811-.583 2.913-1.845 2.992-3.502"
              />
              <path
                transform="translate(11.07 8.2)"
                d="M5.793 1.853C3.411 3.038 1.3 6.064 1.183 8.461 1.132 9.515.707 10.438 0 11.172 5.006 9.867 8.369 5.138 7.962 0c-.472.737-1.188 1.365-2.169 1.853"
              />
            </g>
          </svg>
        </span>
        <span className="stk-rail-btn">
          <svg
            aria-hidden
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            className="text-[#444950]"
          >
            <path
              d="M19.4695 7.832C19.3995 7.616 19.2135 7.462 18.9875 7.429L13.1655 6.478L10.5365 1.331C10.4355 1.127 10.2295 1 9.99947 1C9.77047 1 9.56447 1.127 9.46247 1.331L6.85147 6.478L1.01247 7.429C0.78547 7.462 0.60047 7.616 0.53047 7.832C0.45847 8.048 0.51647 8.281 0.68047 8.439L4.85447 12.348L3.90747 18.308C3.86947 18.532 3.96147 18.754 4.14947 18.888C4.25247 18.962 4.33547 19 4.45847 19C4.55347 19 4.69047 18.978 4.77847 18.931L9.99947 16.261L15.2215 18.931C15.4225 19.036 15.6645 19.02 15.8505 18.888C16.0375 18.754 16.1295 18.532 16.0905 18.307L15.1455 12.348L19.3195 8.439C19.4835 8.281 19.5405 8.048 19.4695 7.832Z"
              stroke="currentColor"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <hr />
        <span className="stk-rail-btn">
          <svg
            aria-hidden
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-[#444950]"
          >
            <path d="M19.5 10C19.5 15.247 15.247 19.5 10 19.5C4.753 19.5 0.5 15.247 0.5 10C0.5 4.753 4.753 0.5 10 0.5C15.247 0.5 19.5 4.753 19.5 10Z" />
            <path d="M5.5 10H14.5" />
            <path d="M10 5.5V14.5" />
          </svg>
        </span>
        <span className="stk-rail-foot">
          <span className="stk-person stk-person-me" aria-hidden />
          <span className="stk-rail-btn" data-quiet>
            <TbBell size={20} />
          </span>
          <span className="stk-rail-btn" data-quiet>
            <TbLayoutSidebarLeftExpand size={20} />
          </span>
        </span>
      </nav>

      <h3 className="stk-title">
        Sticker Tool <span>/</span> Catalog
      </h3>

      {/* Search. */}
      <label className="stk-card stk-search" data-search>
        <TbSearch size={16} className="shrink-0 text-[#444950]" />
        {filter && (
          <span className="stk-query" data-query>
            <span className="stk-tok">Tag</span>
            <span className="stk-tok">includes</span>
            <span className="stk-tok">heart</span>
          </span>
        )}
        <input
          value={query}
          onChange={noop}
          placeholder={filter ? "" : "Search stickers…"}
          aria-label="Search stickers"
        />
        {(filter || query) && (
          <>
            <button
              type="button"
              className="stk-link"
              data-clear
              onClick={() => {
                setFilter(false)
                setQuery("")
              }}
            >
              Clear
            </button>
            <button type="button" className="stk-link">
              Save
            </button>
          </>
        )}
      </label>

      <div className="stk-main">
        {/* The Tray Preview: the tray as the camera shows it. */}
        {preview && (
          <section className="stk-card stk-tray" data-tray>
            <h4>Tray Preview</h4>
            <p>Click to see details, drag and drop to reorder.</p>
            <div className="stk-tray-scroll">
              <div
                ref={trayBox}
                className="stk-tray-grid"
                style={{ height: Math.ceil(order.length / 3) * 98 - 16 }}
              >
                {order.map((name) => (
                  <button
                    key={name}
                    type="button"
                    {...tray.item(name)}
                    data-tile={name}
                    aria-label={name}
                    aria-pressed={details === name}
                    className="stk-tile"
                    onClick={() => select(name)}
                  >
                    <img src={stickers[name].img} alt="" draggable={false} />
                  </button>
                ))}
                {tray.line && (
                  <span
                    aria-hidden
                    className="stk-drop"
                    data-way="down"
                    style={{
                      transform: `translate(${tray.line.x}px, ${tray.line.y}px)`,
                    }}
                  />
                )}
              </div>
            </div>
          </section>
        )}

        {/* The catalog. */}
        <section className="stk-card stk-table">
          <div className="stk-bar">
            <button
              type="button"
              className="stk-btn"
              data-act="preview"
              aria-expanded={preview}
              onClick={() => setPreview((now) => !now)}
            >
              <Placeholder />
              {preview ? "Close Preview" : "Open Preview"}
            </button>
            <button
              type="button"
              className="stk-btn"
              data-tone="green"
              data-act="upload"
              onClick={() => setModal("upload")}
            >
              Upload Stickers
            </button>
            <span className="stk-bulk">
              <span>Bulk Edit:</span>
              {(
                [
                  ["gks", "GKs"],
                  ["collections", "Collections"],
                  ["tags", "Tags"],
                  ["status", "Status"],
                ] as const
              ).map(([act, name]) => (
                <button
                  key={act}
                  type="button"
                  className="stk-btn"
                  data-act={act}
                  aria-disabled={!some}
                  onClick={() =>
                    act === "collections" || act === "tags"
                      ? undefined
                      : openBulk(act)
                  }
                >
                  <Placeholder />
                  {name}
                </button>
              ))}
            </span>
          </div>

          <div className="stk-row stk-head" data-shadow={scrolled || undefined}>
            <span />
            <span className="text-[#8d949e]">
              <TbCircleChevronRight size={16} />
            </span>
            <Check
              label="Select all"
              state={all ? true : some ? "some" : false}
              onChange={() =>
                setChecked(all || some ? new Set() : new Set(shown))
              }
            />
            <span />
            <span>Name</span>
            <span>ID</span>
            <span>Targeting GateKeepers (GKs)</span>
            {!preview && <span>Collections</span>}
            {!preview && <span>Tags</span>}
            <span className="stk-end">
              <TbSortDescending size={14} />
              Tray Order
            </span>
            <span className="stk-end">Status</span>
          </div>

          <div
            className="stk-rows"
            data-rows
            onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
          >
            {shown.map((name) => {
              const s = stickers[name]
              const isOpen = open.has(name)
              return (
                <div
                  key={name}
                  className="stk-group"
                  data-open={isOpen || undefined}
                  data-current={details === name || undefined}
                >
                  <div
                    className="stk-row"
                    data-row={name}
                    onClick={() => select(name)}
                  >
                    <span className="stk-grip">
                      <TbGripVertical size={16} />
                    </span>
                    <button
                      type="button"
                      className="stk-chev"
                      data-chevron
                      aria-expanded={isOpen}
                      aria-label={`${isOpen ? "Hide" : "Show"} ${name}’s assets`}
                      onClick={(e) => {
                        e.stopPropagation()
                        setOpen((now) => flip(now, name))
                      }}
                    >
                      <TbChevronRight size={16} />
                    </button>
                    <Check
                      label={`Select ${name}`}
                      state={checked.has(name)}
                      onChange={() => setChecked((now) => flip(now, name))}
                    />
                    <span className="stk-thumb">
                      <img src={s.img} alt="" />
                      {s.badge && <b>{s.badge}</b>}
                    </span>
                    <span className="stk-name">{s.name}</span>
                    <span className="stk-id">{s.id}</span>
                    <span className="stk-toks">
                      {s.gks.length ? (
                        <>
                          <Token
                            onRemove={() =>
                              patch(name, { gks: s.gks.slice(1) })
                            }
                          >
                            {s.gks[0]}
                          </Token>
                          {s.gks.length > 1 && (
                            <span className="stk-more">
                              +{s.gks.length - 1}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="stk-tok">
                          <TbPlus size={16} />
                          Add
                        </span>
                      )}
                    </span>
                    {!preview && (
                      <span className="stk-toks">
                        {s.collections.map((c) => (
                          <span key={c} className="stk-tok">
                            {c}
                          </span>
                        ))}
                      </span>
                    )}
                    {!preview && (
                      <span className="stk-toks">
                        {s.tags.map((t) => (
                          <span key={t} className="stk-tok">
                            {t}
                          </span>
                        ))}
                      </span>
                    )}
                    <span className="stk-end stk-num">{s.order}</span>
                    <span className="stk-end stk-status">
                      {s.active ? "Active" : "Disabled"}
                      <Switch
                        on={s.active}
                        label={`${name} is active`}
                        onChange={() => patch(name, { active: !s.active })}
                      />
                    </span>
                  </div>
                  {isOpen && (
                    <>
                      <div className="stk-row stk-subhead">
                        <span />
                        <span />
                        <span />
                        <span />
                        <span>Accessibility Label</span>
                        <span />
                        <span>
                          <i>Size</i>Format
                        </span>
                        {!preview && <span />}
                        {!preview && <span />}
                        <span className="stk-end">Tap Order</span>
                        <span />
                      </div>
                      {s.taps.map((tap, i) => (
                        <div key={tap.id + i} className="stk-row stk-sub">
                          <span />
                          <span className="stk-grip">
                            {s.taps.length > 1 && <TbGripVertical size={16} />}
                          </span>
                          <span />
                          <span className="stk-thumb">
                            <img src={tap.img} alt="" />
                          </span>
                          <span className="stk-name">{tap.label || "-"}</span>
                          <span className="stk-id">{tap.id}</span>
                          <span className="stk-small">
                            <i>{tap.size}</i>PNG
                          </span>
                          {!preview && <span />}
                          {!preview && <span />}
                          <span className="stk-end stk-num">{i}</span>
                          <span className="stk-end stk-danger">Archive</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      </div>

      {/* The details panel, over the catalog's right side. */}
      {one && (
        <aside
          className="stk-panel"
          data-panel
          aria-label={`${one.name} details`}
        >
          <div className="stk-panel-top">
            <span className="stk-thumb" data-size="48">
              <img src={one.img} alt="" />
            </span>
            <span className="stk-status">
              {one.active ? "Active" : "Disabled"}
              <Switch
                on={one.active}
                label={`${one.name} is active`}
                onChange={() => patch(one.name, { active: !one.active })}
              />
            </span>
            <button
              type="button"
              className="stk-x"
              data-close
              aria-label="Close details"
              onClick={() => setDetails(null)}
            >
              <TbX size={20} />
            </button>
          </div>
          <div className="stk-fields">
            <label>
              <b>Sticker Name</b>
              <input value={one.name} readOnly className="stk-input" />
            </label>
            <label data-short>
              <b>Tray Order</b>
              <input
                value={one.order}
                readOnly
                className="stk-input text-end"
              />
            </label>
          </div>
          <p className="stk-idline">
            ID: {one.id} <TbLink size={14} />
          </p>
          <div role="tablist" className="stk-tabs">
            {(
              [
                ["assets", "Assets"],
                ["gks", "Gatekeepers"],
                ["collections", "Collections + Tags"],
                ["activity", "Activity"],
              ] as const
            ).map(([id, name]) => (
              <button
                key={id}
                type="button"
                role="tab"
                data-tab={id}
                aria-selected={tab === id}
                onClick={() => setTab(id)}
              >
                {name}
              </button>
            ))}
            <span className="stk-danger">Archive</span>
          </div>

          {tab === "assets" && (
            <div className="stk-pane">
              <p className="stk-hint">
                Click image to replace. Drag and drop to reorder.
              </p>
              <div className="stk-assets-head">
                <b>Accessibility Label</b>
                <b>
                  <TbSortDescending size={14} />
                  Tap Order
                </b>
              </div>
              {one.taps.map((tap, i) => (
                <div key={tap.id + i} className="stk-asset">
                  <span className="stk-grip">
                    <TbGripVertical size={16} />
                  </span>
                  <span className="stk-shot">
                    <img src={tap.img} alt="" />
                  </span>
                  <span className="stk-asset-label">
                    <input
                      className="stk-input"
                      placeholder="Description…"
                      defaultValue={tap.label === "-" ? "" : tap.label}
                      aria-label="Accessibility label"
                    />
                    <span className="stk-idline">
                      ID: {tap.id} <TbLink size={14} />
                    </span>
                  </span>
                  <input
                    className="stk-input stk-input-n"
                    defaultValue={i}
                    aria-label="Tap order"
                  />
                  <TbTrashFilled size={16} className="text-[#fa383e]" />
                </div>
              ))}
              <button
                type="button"
                className="stk-btn w-full"
                data-tone="green"
              >
                Upload Stickers
              </button>
            </div>
          )}
          {tab === "gks" && (
            <div className="stk-pane">
              <h5>Targeting GKs</h5>
              <p className="stk-lorem" data-wrap>
                Tempus cursus eu neque mattis ad suspendisse varius consectetur
                nunc consectetur habitant.
              </p>
              <input
                className="stk-input w-full"
                placeholder="Search and add GKs…"
                aria-label="Search and add GKs"
              />
              <div className="stk-well">
                {one.gks.map((gk) => (
                  <Token
                    key={gk}
                    onRemove={() =>
                      patch(one.name, {
                        gks: one.gks.filter((x) => x !== gk),
                      })
                    }
                  >
                    {gk}
                  </Token>
                ))}
              </div>
            </div>
          )}
          {tab === "collections" && (
            <div className="stk-pane">
              {(["collections", "tags"] as const).map((kind) => (
                <div key={kind} className="stk-set">
                  <h5 data-big>{kind === "tags" ? "Tags" : "Collections"}</h5>
                  <p className="stk-lorem">
                    {kind === "tags"
                      ? "A vehicula a volutpat neque eleifend a massa."
                      : "Euismod nibh mi eleifend erat arcu fermentum eu id nec."}
                  </p>
                  <input
                    className="stk-input w-full"
                    placeholder="Search and add collections…"
                    aria-label={`Search and add ${kind}`}
                  />
                  <div className="stk-well">
                    {one[kind].map((x) => (
                      <Token
                        key={x}
                        onRemove={() =>
                          patch(one.name, {
                            [kind]: one[kind].filter((y) => y !== x),
                          })
                        }
                      >
                        {x}
                      </Token>
                    ))}
                  </div>
                  <h5>Suggested {kind === "tags" ? "Tags" : "Collections"}</h5>
                  <div className="stk-toks">
                    {SUGGESTED[kind]
                      .filter((x) => !one[kind].includes(x))
                      .map((x) => (
                        <Token
                          key={x}
                          onClick={() =>
                            patch(one.name, { [kind]: [...one[kind], x] })
                          }
                        >
                          {x}
                        </Token>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          {tab === "activity" && (
            <div className="stk-pane">
              {ACTIVITY.map((line, i) => (
                <div key={i} className="stk-activity">
                  <Person name={line.who} />
                  <span>{line.who}</span>
                  <span>
                    {line.what}
                    <small>{line.when}</small>
                  </span>
                </div>
              ))}
            </div>
          )}
        </aside>
      )}

      {/* The dialogs. */}
      {modal && (
        <div className="stk-veil" data-veil>
          {modal === "upload" ? (
            <div
              role="dialog"
              aria-label="Upload Stickers"
              className="stk-modal"
              data-modal="upload"
              data-many={uploads.length > 1 || undefined}
            >
              <div className="stk-modal-top">
                <h4>Upload Stickers</h4>
                <p>Adipiscing condimentum ad fringilla ullamcorper.</p>
                <button
                  type="button"
                  className="stk-x"
                  data-close
                  aria-label="Close"
                  onClick={closeUpload}
                >
                  <TbX size={20} />
                </button>
              </div>
              {uploads.length > 0 && (
                <div className="stk-up-head">
                  <b>
                    Sticker Name
                    <br />
                    Accessibility Label
                  </b>
                  {uploads.length > 1 && (
                    <b className="text-end">
                      Group Order
                      <br />
                      Tap Order
                    </b>
                  )}
                </div>
              )}
              <div className="stk-up-scroll">
                {uploads.length > 0 && (
                  <div
                    ref={pileBox}
                    className="stk-up-rows"
                    style={{ height: uploads.length * 112 }}
                  >
                    {uploads.map((row) => (
                      <div
                        key={row.key}
                        className="stk-up-row"
                        data-up
                        data-group={
                          row.name ? groups.indexOf(row.group) % 3 : undefined
                        }
                        {...pile.item(String(row.key))}
                        // Only the grip takes hold of a row.
                        onPointerDown={undefined}
                      >
                        {uploads.length > 1 && (
                          <span
                            className="stk-grip"
                            data-grip
                            onPointerDown={
                              pile.item(String(row.key)).onPointerDown
                            }
                          >
                            <TbGripVertical size={16} />
                          </span>
                        )}
                        <span
                          className="stk-shot"
                          data-loading={!row.loaded || undefined}
                        >
                          {row.loaded ? (
                            <img src={row.img} alt="" draggable={false} />
                          ) : (
                            <span className="stk-spin" />
                          )}
                        </span>
                        <span className="stk-up-fields">
                          <input
                            className="stk-input"
                            placeholder="Name"
                            aria-label="Sticker name"
                            data-field="name"
                            value={row.name}
                            onChange={noop}
                          />
                          <input
                            className="stk-input"
                            placeholder="Label"
                            aria-label="Accessibility label"
                            data-field="label"
                            value={row.label}
                            onChange={noop}
                          />
                        </span>
                        {uploads.length > 1 && (
                          <span className="stk-up-fields" data-n>
                            <input
                              className="stk-input stk-input-n"
                              aria-label="Group order"
                              data-field="group"
                              inputMode="numeric"
                              value={row.group}
                              onChange={noop}
                            />
                            <input
                              className="stk-input stk-input-n"
                              aria-label="Tap order"
                              data-field="tap"
                              inputMode="numeric"
                              value={row.tap}
                              onChange={noop}
                            />
                          </span>
                        )}
                        <button
                          type="button"
                          className="stk-trash"
                          aria-label="Remove"
                          onClick={() =>
                            setUploads((rows) =>
                              rows.filter((x) => x.key !== row.key)
                            )
                          }
                        >
                          <TbTrashFilled size={16} />
                        </button>
                      </div>
                    ))}
                    {pile.line && (
                      <span
                        aria-hidden
                        className="stk-drop"
                        data-way="across"
                        style={{
                          transform: `translate(0, ${pile.line.y}px)`,
                        }}
                      />
                    )}
                  </div>
                )}
                <div className="stk-zone">
                  Drop asset files here
                  <span>
                    or{" "}
                    <button
                      type="button"
                      className="stk-link"
                      data-choose
                      onClick={choose}
                    >
                      choose file…
                    </button>
                  </span>
                </div>
              </div>
              <div className="stk-modal-foot">
                <span />
                <button
                  type="button"
                  className="stk-btn"
                  data-tone="blue"
                  data-apply
                  onClick={closeUpload}
                >
                  Add Stickers
                </button>
              </div>
            </div>
          ) : (
            <div
              role="dialog"
              aria-label={
                modal === "gks" ? "Bulk Edit GKs" : "Bulk Edit Status"
              }
              className="stk-modal"
              data-modal={modal}
            >
              <div className="stk-modal-top">
                <h4>
                  {modal === "gks" ? "Bulk Edit Gks" : "Bulk Edit Status"}
                </h4>
                <p>
                  {modal === "gks"
                    ? "Adipiscing condimentum ad fringilla ullamcorper."
                    : "Gravida convallis parturient sem quisque ut a adipiscing id mus."}
                </p>
                <button
                  type="button"
                  className="stk-x"
                  data-close
                  aria-label="Close"
                  onClick={() => setModal(null)}
                >
                  <TbX size={20} />
                </button>
              </div>
              {modal === "gks" ? (
                <div className="stk-modal-body">
                  <input
                    className="stk-input w-full"
                    placeholder="Search and add GKs…"
                    aria-label="Search and add GKs"
                  />
                  <div className="stk-well" data-tall>
                    {bulkGks.map((gk) => (
                      <Token
                        key={gk}
                        onRemove={() =>
                          setBulkGks((now) => now.filter((x) => x !== gk))
                        }
                      >
                        {gk}
                      </Token>
                    ))}
                  </div>
                </div>
              ) : (
                <label className="stk-modal-body stk-modal-switch">
                  <Switch
                    on={bulkOff}
                    label="Disable selected stickers"
                    onChange={() => setBulkOff((now) => !now)}
                  />
                  Disable selected stickers
                </label>
              )}
              <div className="stk-modal-foot">
                <span className="stk-link">Learn More</span>
                <button
                  type="button"
                  className="stk-btn"
                  data-cancel
                  onClick={() => setModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="stk-btn"
                  data-tone="blue"
                  data-apply
                  onClick={applyBulk}
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
