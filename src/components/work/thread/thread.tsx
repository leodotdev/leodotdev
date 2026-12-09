import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  TbBrandX,
  TbChevronLeft,
  TbChevronRight,
  TbLayoutGrid,
  TbPlayerPlayFilled,
  TbPlayerStopFilled,
  TbStack2,
  TbVolume,
  TbVolumeOff,
  TbWorld,
} from "react-icons/tb"
import { notify } from "@/components/ui/toast"
import { chime, wakeSound } from "@/components/work/thread/sound"
import { CLIPS, still } from "@/components/work/claude/media"
import { ClipBox, Demo, warmDemo } from "@/components/work/thread/demo"
import { LINKS, PEOPLE, THREAD } from "@/components/work/thread/script"
import shots from "@/components/work/thread/shots.json"
import type { ReactNode } from "react"
import type { Item, Tap, Who, Work } from "@/components/work/thread/script"

// The thread itself: an iMessage conversation that plays from its first
// message to its last (typing dots before the other side's, Leo's own
// simply sent), or, stopped, is all there to scroll through. Styled by
// `.im-*` in src/imessage.css. There is no field at the foot and Leo's
// messages are not typed out (Leo, 2026-12-08: "we dont need the typing or
// this whole section").

const SIZES = shots as Record<string, Array<number> | undefined>

/** The spring the thread glides up on as a message arrives: soft, with
    hardly any bounce, as iOS moves a conversation. */
const GLIDE =
  "linear(0, 0.069, 0.218, 0.388, 0.547, 0.681, 0.786, 0.864, 0.919, 0.956, 0.98, 0.994, 1.002, 1.005, 1.006, 1.006, 1.005, 1.004, 1.003, 1.002, 1.001, 1.001, 1.001, 1, 1)"

// The thread's cadence is two people's, not a metronome's (Leo, 2026-12-08:
// "lets make the cadence of everything more natural"). Whoever speaks next
// first takes in what was just said, if the other said it: a beat for a
// short line, longer for a long one or for pictures. Then they write: the
// other side's dots show for as long as its line would take to type, and
// Leo's own, whose typing is not shown, arrives after as long. So a short
// reply is quick and a long one takes its time, his follow-ups come close
// on each other, and pictures he had ready follow his words at once. Each
// wait is also a little off its measure, by the message's place, the same
// every time.

/** A wait between 0.82 and 1.18 of itself, by the message's place. */
const about = (ms: number, i: number) =>
  ms * (0.82 + 0.36 * (((i * 2654435761) >>> 0) / 4294967296))

/** Taking in what the other side just said. */
const take = (last: Item | undefined) =>
  !last || last.kind === "time"
    ? 300
    : last.kind === "text"
      ? Math.min(1500, 350 + last.text.length * 13) + (last.taps ? 500 : 0)
      : 1700

/** Writing a line this long. */
const write = (text: string) => Math.min(2400, 450 + text.length * 26)

/** The phone, where the thread scrolls inside it (from a tablet up). */
const nestedOf = (box: HTMLElement | null) =>
  box && getComputedStyle(box).overflowY === "auto" ? box : null
/** Where the thread's sight ends: the phone's foot, or the window's. */
const floorOf = (box: HTMLElement | null) =>
  nestedOf(box)?.getBoundingClientRect().bottom ?? window.innerHeight

/** A text's words, with `[words](address)` as links. */
function Words({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/)
  return (
    <>
      {parts.map((part, i) => {
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
        return link ? (
          <a key={i} href={link[2]} target="_blank" rel="noreferrer">
            {link[1]}
          </a>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      })}
    </>
  )
}

/** The addresses linked in a text, in order. */
const linksOf = (text: string) =>
  [...text.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1])

/** A link's preview: the card Messages makes of a link sent, its site's
    mark, its title, and its host. */
function LinkCard({ href }: { href: string }) {
  const host = new URL(href).hostname.replace(/^www\./, "")
  const link = LINKS[href]
  return (
    <a className="im-link" href={href} target="_blank" rel="noreferrer">
      <span
        className="im-link-art"
        data-ivory={host === "anthropic.com" ? "" : undefined}
        aria-hidden
      >
        {host === "claude.com" ? (
          <img src="/logo-claude.svg" alt="" width={22} height={22} />
        ) : host === "anthropic.com" ? (
          <img src="/logo-anthropic.svg" alt="" width={24} height={24} />
        ) : host === "x.com" ? (
          <TbBrandX />
        ) : (
          <TbWorld />
        )}
        {link?.art ? (
          <img
            className="im-link-pic"
            data-fit={link.fit}
            src={link.art}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => e.currentTarget.remove()}
          />
        ) : null}
      </span>
      <span className="im-link-text">
        <b>{link?.title ?? host}</b>
        <span>{host}</span>
      </span>
    </a>
  )
}

type Tile = {
  key: string
  /** What a press on it does, said for a screen reader. */
  label: string
  open: () => void
  warm?: () => void
  tone?: string
  clip?: boolean
  picture: ReactNode
}

/** Things sent together, as Messages shows four or more: a stack, the
    first on top and the next two leaning out from behind it, swiped (or
    stepped with the arrows) through, over how many there are and a button
    that lays them all out as a grid. Fewer than four are the grid. */
function Batch({
  tiles,
  noun,
  children,
}: {
  tiles: Array<Tile>
  noun: string
  children?: ReactNode
}) {
  const n = tiles.length
  const stackable = n >= 4
  const [grid, setGrid] = useState(false)
  const [at, setAt] = useState(0)
  const drag = useRef<{ x: number; moved: boolean; el: HTMLElement } | null>(
    null
  )
  const step = (by: number) => setAt((a) => (a + by + n) % n)
  const stacked = stackable && !grid

  /* A sideways scroll goes through the stack (Leo, 2026-12-08: "i should
     be able to left right scroll through batches"): two fingers on a
     trackpad, or a wheel turned sideways. The top card follows the fingers
     and, past a third of the way, gives up its place; the scroll's own
     coasting after that is let run out, so one flick is one card, and a
     new push while it coasts is the next. A native listener, since React's
     is passive and the browser would take the swipe for Back. */
  const stack = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = stack.current
    if (!stacked || !box) return
    let sum = 0
    let held = false
    let was = 0
    let since = 0
    let idle: ReturnType<typeof setTimeout> | undefined
    const top = () => box.querySelector<HTMLElement>('[data-k="0"]')
    const rest = (el = top()) => {
      if (!el) return
      delete el.dataset.drag
      el.style.translate = ""
      el.style.rotate = ""
    }
    const wheel = (e: WheelEvent) => {
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return
      e.preventDefault()
      e.stopPropagation()
      clearTimeout(idle)
      idle = setTimeout(() => {
        sum = 0
        held = false
        rest()
      }, 140)
      const size = Math.abs(dx)
      const now = performance.now()
      if (held) {
        // Coasting dies away; a push that grows again is a new one.
        if (now - since > 220 && size > was + 4) held = false
        was = size
        if (held) return
      }
      was = size
      sum -= dx
      const el = top()
      if (!el) return
      if (Math.abs(sum) > 72) {
        rest(el)
        setAt((a) => (a + (sum < 0 ? 1 : -1) + n) % n)
        sum = 0
        held = true
        since = now
        return
      }
      el.dataset.drag = ""
      el.style.translate = `${sum}px 0`
      el.style.rotate = `${sum / 24}deg`
    }
    box.addEventListener("wheel", wheel, { passive: false })
    return () => {
      clearTimeout(idle)
      box.removeEventListener("wheel", wheel)
    }
  }, [stacked, n])

  const tile = (t: Tile, i: number) => {
    const k = (i - at + n) % n
    return (
      <button
        key={t.key}
        type="button"
        className={t.clip ? "im-shot im-clip" : "im-shot"}
        style={t.tone ? { backgroundColor: t.tone } : undefined}
        data-k={
          stacked ? (k < 3 ? k : k === n - 1 ? "gone" : "rest") : undefined
        }
        tabIndex={stacked && k !== 0 ? -1 : undefined}
        aria-hidden={stacked && k !== 0 ? true : undefined}
        aria-label={t.label}
        onPointerEnter={t.warm}
        onClick={() => {
          if (drag.current?.moved) return
          if (stacked && k !== 0) setAt(i)
          else t.open()
        }}
      >
        {t.picture}
        {t.clip && <i aria-hidden />}
      </button>
    )
  }

  return (
    <div className="im-batch">
      {stacked ? (
        <div
          ref={stack}
          className="im-stack"
          role="group"
          aria-label={`${n} ${noun}, ${at + 1} of ${n} on top`}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1)
            else if (e.key === "ArrowLeft") step(-1)
          }}
          onPointerDown={(e) => {
            const el =
              e.currentTarget.querySelector<HTMLElement>('[data-k="0"]')
            if (el) drag.current = { x: e.clientX, moved: false, el }
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d || !(e.buttons || e.pointerType === "touch")) return
            const dx = e.clientX - d.x
            if (!d.moved && Math.abs(dx) < 6) return
            d.moved = true
            d.el.dataset.drag = ""
            d.el.style.translate = `${dx}px 0`
            d.el.style.rotate = `${dx / 24}deg`
          }}
          onPointerUp={(e) => {
            const d = drag.current
            if (!d) return
            const dx = e.clientX - d.x
            delete d.el.dataset.drag
            d.el.style.translate = ""
            d.el.style.rotate = ""
            if (d.moved && Math.abs(dx) > 48) step(dx < 0 ? 1 : -1)
            // (The click that follows a drag is let go by `moved`.)
            setTimeout(() => (drag.current = null))
          }}
          onPointerCancel={() => {
            const d = drag.current
            if (!d) return
            delete d.el.dataset.drag
            d.el.style.translate = ""
            d.el.style.rotate = ""
            drag.current = null
          }}
        >
          {tiles.map(tile)}
          <button
            type="button"
            className="im-stack-step im-glass"
            data-way="back"
            onClick={() => step(-1)}
            aria-label="The one before"
          >
            <TbChevronLeft aria-hidden />
          </button>
          <button
            type="button"
            className="im-stack-step im-glass"
            data-way="on"
            onClick={() => step(1)}
            aria-label="The next one"
          >
            <TbChevronRight aria-hidden />
          </button>
        </div>
      ) : (
        <div className="im-set" data-n={n}>
          {tiles.map(tile)}
        </div>
      )}
      {stackable && (
        <div className="im-batch-cap">
          <span>
            {n} {noun}
          </span>
          <button
            type="button"
            onClick={() => setGrid(!grid)}
            aria-label={
              grid ? "Show them as a stack" : "Show them all as a grid"
            }
          >
            {grid ? <TbStack2 aria-hidden /> : <TbLayoutGrid aria-hidden />}
          </button>
        </div>
      )}
      {children}
    </div>
  )
}

/** A text's bubble. One that is a single line is fully round, as iOS
    draws it, and one of several lines a squircle (Leo, 2026-12-08: "i like
    the squircles but them full round if 1 line"). The server guesses by
    the text's length; the bubble's own height then says, written straight
    to the element as its width changes. */
function Bubble({
  text,
  tail,
  children,
}: {
  text: string
  tail: boolean
  children?: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const plain = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const mark = () => el.toggleAttribute("data-one", el.offsetHeight < 56)
    mark()
    const seen = new ResizeObserver(mark)
    seen.observe(el)
    return () => seen.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className="im-b"
      data-tail={tail ? "" : undefined}
      data-one={plain.length <= 24 ? "" : undefined}
    >
      <Words text={text} />
      {children}
    </div>
  )
}

function Taps({ taps, play }: { taps?: Array<Tap>; play: boolean }) {
  if (!taps) return null
  return (
    <span className="im-taps" data-new={play ? "" : undefined}>
      {taps.map((tap, i) => (
        <span
          key={i}
          className="im-tap"
          data-mine={tap.by === "leo" ? "" : undefined}
          role="img"
          aria-label={`${tap.by === "leo" ? "Leo" : PEOPLE[tap.by].name} reacted ${tap.emoji}`}
        >
          {tap.emoji}
        </span>
      ))}
    </span>
  )
}

/** When a message this far into the thread was read: the thread starts
    at 9:41 and a minute passes every eight messages or so. */
const readAt = (i: number) => `9:${41 + Math.floor(i / 8)} AM`

/** How long after the last scroll down the thread still hurries. */
const HURRY = 450

export function Thread() {
  // How many of the thread's items are there, and whether it is playing.
  const [count, setCount] = useState(0)
  const [mode, setMode] = useState<"play" | "all">("play")
  const [run, setRun] = useState(0)
  // The other side typing.
  const [typing, setTyping] = useState<Exclude<Who, "leo"> | null>(null)
  const [open, setOpen] = useState<Work | null>(null)
  const [clip, setClip] = useState<number | null>(null)

  // Sound, off until asked for (Leo, 2026-12-08: "can we even do sound
  // (off by default)").
  const [sound, setSound] = useState(false)
  const loud = useRef(false)
  useEffect(() => {
    loud.current = sound
  }, [sound])

  // The thread waits while something is open over it, or the tab is out
  // of sight.
  const held = useRef(false)
  useEffect(() => {
    held.current = open !== null || clip !== null
  }, [open, clip])

  // Scrolling down asks for more, so the thread hurries for as long as the
  // visitor keeps at it and a moment after (Leo, 2026-12-08: "if a user
  // scrolls down the convo should speed up"): the time of the last scroll
  // down, by a wheel or a finger.
  const hurry = useRef(-Infinity)

  useEffect(() => {
    if (mode !== "play") return
    const state = { live: true }
    // (Asked through a call: read directly, the checker takes it for
    // always true, since nothing in the loop itself changes it.)
    const live = () => state.live
    const still_ = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const sleep = async (ms: number) => {
      let left = ms
      while (live() && left > 0) {
        await new Promise((done) => window.setTimeout(done, 40))
        // (Five times as fast while the visitor is scrolling down.)
        if (!held.current && !document.hidden)
          left -= performance.now() - hurry.current < HURRY ? 200 : 40
      }
    }
    void (async () => {
      if (still_) {
        // Under reduced motion the thread is simply all there.
        await Promise.resolve()
        setCount(THREAD.length)
        setMode("all")
        return
      }
      await sleep(600)
      for (let i = 0; i < THREAD.length && live(); i++) {
        const item = THREAD[i]
        const last = i ? THREAD[i - 1] : undefined
        if (item.kind === "time") {
          setCount(i + 1)
          await sleep(300)
          continue
        }
        // The other side has spoken: this one takes it in first.
        const turn = !last || last.kind === "time" || last.from !== item.from
        if (turn) await sleep(about(take(last), i))
        if (item.from !== "leo") {
          setTyping(item.from)
          await sleep(about(write(item.text), i))
          if (!live()) return
          setTyping(null)
        } else if (item.kind === "text") {
          // (A follow-up of his own is already half written.)
          await sleep(about(write(item.text) * (turn ? 1 : 0.8), i))
        } else {
          // Pictures: found and sent, quicker after his own words.
          await sleep(about(turn ? 1100 : 650, i))
        }
        if (!live()) return
        setCount(i + 1)
        if (loud.current) {
          chime(item.from === "leo" ? "out" : "in")
          if (item.kind !== "clips" && item.taps)
            window.setTimeout(() => loud.current && chime("tap"), 750)
        }
        // A breath before anything else moves.
        await sleep(250)
      }
      // (The last message is read before the thread stops playing.)
      await sleep(1200)
      if (live()) setMode("all")
    })()
    return () => {
      state.live = false
      setTyping(null)
    }
  }, [mode, run])

  // Playing, the page keeps to the newest message, unless the visitor has
  // scrolled away from it; back near the end, it follows again.
  const list = useRef<HTMLOListElement>(null)
  const follow = useRef(true)
  // From a tablet up the thread is in a phone and scrolls inside it
  // (Leo, 2026-12-08: "put the whole thing in a rounded phone container
  // with nested scrolling (but scrolling on the main site scrolls the
  // nested)"); on a phone it is the page, which scrolls as before.
  const phone = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let touchY: number | null = null
    const away = (e: Event) => {
      let down = false
      if (e instanceof WheelEvent) down = e.deltaY > 0
      else if (e instanceof TouchEvent && e.touches.length) {
        // A finger moving up the screen scrolls down.
        const y = e.touches[0].clientY
        down = touchY !== null && y < touchY
        if (touchY !== null && y === touchY) return
        touchY = y
      }
      if (down) hurry.current = performance.now()
      else follow.current = false
    }
    const lift = () => (touchY = null)
    const near = () => {
      const el = list.current?.lastElementChild
      if (el && el.getBoundingClientRect().bottom < floorOf(phone.current) + 80)
        follow.current = true
    }
    // A wheel turned anywhere on the page scrolls the phone: over the
    // phone it scrolls by itself, and elsewhere it is handed on. (Not
    // while something is open over the page.)
    const hand = (e: WheelEvent) => {
      const box = nestedOf(phone.current)
      if (!box || !(e.target instanceof Node) || box.contains(e.target)) return
      if (!document.getElementById("app")?.contains(e.target)) return
      box.scrollTop += e.deltaY
    }
    const box = phone.current
    window.addEventListener("wheel", away, { passive: true })
    window.addEventListener("wheel", hand, { passive: true })
    window.addEventListener("touchmove", away, { passive: true })
    window.addEventListener("touchend", lift, { passive: true })
    window.addEventListener("scroll", near, { passive: true })
    box?.addEventListener("scroll", near, { passive: true })
    return () => {
      window.removeEventListener("wheel", away)
      window.removeEventListener("wheel", hand)
      window.removeEventListener("touchmove", away)
      window.removeEventListener("touchend", lift)
      window.removeEventListener("scroll", near)
      box?.removeEventListener("scroll", near)
    }
  }, [])
  useLayoutEffect(() => {
    // (The newest message, not the thread's own foot: the thread is as
    // tall as the window from the start, and its foot is below it.)
    const el = list.current?.lastElementChild
    if (mode !== "play" || !el) return
    // One of his own is sent from the field a real thread has at its foot,
    // which is just under what shows of this one: how far below its place
    // that is, for its entrance to start from (`im-send`).
    // (Less what the thread's own glide already starts it lower by.)
    // And from the middle of that foot, where the field is: how far each
    // of its parts is to the side of it (`--im-x`). Measured once, before
    // the entrance has moved anything.
    const rise = (e: Element, glide = 0) => {
      if (!(e instanceof HTMLElement) || e.dataset.from !== "out") return
      if (e.style.getPropertyValue("--im-rise")) return
      const box = nestedOf(phone.current)?.getBoundingClientRect()
      const mid = box ? box.left + box.width / 2 : window.innerWidth / 2
      const floor = floorOf(phone.current)
      const top = e.getBoundingClientRect().top
      e.style.setProperty(
        "--im-rise",
        `${Math.max(0, floor - top - glide) + 8}px`
      )
      for (const part of e.querySelectorAll<HTMLElement>(".im-col > *")) {
        const r = part.getBoundingClientRect()
        part.style.setProperty("--im-x", `${mid - (r.left + r.width / 2)}px`)
      }
    }
    if (!follow.current) return rise(el)
    if (el.getBoundingClientRect().bottom <= floorOf(phone.current) - 48)
      return rise(el)
    // The thread makes room at once and glides up into it, on a soft
    // spring, with the new message riding up from below as iOS has it
    // (Leo, 2026-12-08: "the way the bubbles enter in should be more like
    // ios, more asmr, more apple"). The glide is added to any still
    // running, so messages that arrive close together do not jump.
    const box = nestedOf(phone.current)
    const at = () => (box ? box.scrollTop : window.scrollY)
    const before = at()
    el.scrollIntoView({ block: "end", behavior: "instant" })
    const moved = at() - before
    rise(el, Math.max(0, moved))
    if (moved <= 0 || !list.current) return
    const frames = [{ translate: `0 ${moved}px` }, { translate: "0 0" }]
    try {
      list.current.animate(frames, {
        duration: 800,
        easing: GLIDE,
        composite: "add",
      })
    } catch {
      list.current.animate(frames, {
        duration: 500,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)",
      })
    }
  }, [count, typing, mode])

  const stop = () => {
    setMode("all")
    setCount(THREAD.length)
  }
  const replay = () => {
    follow.current = true
    window.scrollTo({ top: 0, behavior: "instant" })
    phone.current?.scrollTo({ top: 0, behavior: "instant" })
    setCount(0)
    setMode("play")
    setRun((n) => n + 1)
  }

  const play = mode === "play"
  const items = THREAD.slice(0, count)
  // Under the last message he sent, as Messages says it (Leo, 2026-12-08:
  // "it needs the delivered and read metadata to feel more authentic"):
  // Delivered while it is the newest thing in the thread, and Read, with
  // the time, from the moment the other side starts to answer.
  const lastOut = items.reduce(
    (at, item, i) => (item.kind !== "time" && item.from === "leo" ? i : at),
    -1
  )
  const fromOf = (item: Item | undefined) =>
    item && item.kind !== "time" ? item.from : null

  return (
    <div ref={phone} className="im">
      <header className="im-head">
        {/* The project where a contact would be: its mark over its name. */}
        <a
          className="im-who"
          href="https://claude.com/"
          target="_blank"
          rel="noreferrer"
          aria-label="Claude.com, opens in a new tab"
        >
          <span className="im-ava">
            <img src="/logo-claude.svg" alt="" width={30} height={30} />
          </span>
          <span className="im-who-name im-glass">
            Claude.com <span aria-hidden>›</span>
          </span>
        </a>
        <button
          type="button"
          className="im-sound im-glass"
          aria-pressed={sound}
          aria-label={sound ? "Turn sound off" : "Turn sound on"}
          onClick={() => {
            if (!sound) wakeSound()
            setSound(!sound)
            notify(sound ? "Sound turned off" : "Sound turned on")
          }}
        >
          {sound ? <TbVolume aria-hidden /> : <TbVolumeOff aria-hidden />}
        </button>
        <button
          type="button"
          className="im-play im-glass"
          onClick={play ? stop : replay}
          aria-label={
            play
              ? "Stop and show the whole thread"
              : "Play the thread from the start"
          }
        >
          {play ? (
            <TbPlayerStopFilled aria-hidden />
          ) : (
            <TbPlayerPlayFilled aria-hidden />
          )}
          {play ? "Stop" : "Play"}
        </button>
      </header>

      <ol ref={list} className="im-list">
        {items.map((item, i) => {
          if (item.kind === "time")
            return (
              <li key={i} className="im-time">
                <b>{item.text.split(" ")[0]}</b>{" "}
                {item.text.split(" ").slice(1).join(" ")}
              </li>
            )
          const mine = item.from === "leo"
          const first = fromOf(items.at(i - 1)) !== item.from || i === 0
          const last = fromOf(items.at(i + 1)) !== item.from
          return (
            <li
              key={i}
              className="im-row"
              data-from={mine ? "out" : "in"}
              data-first={first ? "" : undefined}
              data-new={play ? "" : undefined}
              data-tapped={item.kind !== "clips" && item.taps ? "" : undefined}
            >
              <div className="im-col">
                {item.kind === "text" ? (
                  <>
                    <Bubble
                      text={item.text}
                      tail={last && !linksOf(item.text).length}
                    >
                      <Taps taps={item.taps} play={play} />
                    </Bubble>
                    {linksOf(item.text).map((href) => (
                      <LinkCard key={href} href={href} />
                    ))}
                  </>
                ) : item.kind === "clips" ? (
                  <Batch
                    noun="Videos"
                    tiles={CLIPS.map((c, n) => ({
                      key: c.id,
                      label: `${c.label}: play the clip`,
                      open: () => setClip(n),
                      tone: c.tone,
                      clip: true,
                      picture: (
                        <img
                          src={still(c.id)}
                          alt=""
                          width={320}
                          height={320}
                          decoding="async"
                          draggable={false}
                        />
                      ),
                    }))}
                  />
                ) : (
                  <Batch
                    noun="Photos"
                    tiles={item.works.map((work) => ({
                      key: work.slug,
                      label: `${work.title}: open the live demo`,
                      open: () => setOpen(work),
                      warm: () => warmDemo(work.slug),
                      picture: (
                        <img
                          src={`/work/claude/thread/${work.slug}.webp`}
                          alt={`${work.title}, from the Claude.com design system`}
                          width={SIZES[work.slug]?.[0]}
                          height={SIZES[work.slug]?.[1]}
                          decoding="async"
                          draggable={false}
                        />
                      ),
                    }))}
                  >
                    <Taps taps={item.taps} play={play} />
                  </Batch>
                )}
                {i === lastOut &&
                  (i === items.length - 1 && !typing ? (
                    <span className="im-status" key="delivered">
                      Delivered
                    </span>
                  ) : (
                    <span className="im-status" key="read">
                      <b>Read</b> {readAt(i)}
                    </span>
                  ))}
              </div>
            </li>
          )
        })}
        {typing && (
          <li className="im-row" data-from="in" data-first="" data-new="">
            <div className="im-col">
              <div
                className="im-b im-typing"
                role="status"
                aria-label={`${PEOPLE[typing].name} is typing`}
              >
                <i />
                <i />
                <i />
              </div>
            </div>
          </li>
        )}
      </ol>

      <Demo work={open} close={() => setOpen(null)} />
      <ClipBox at={clip} go={setClip} />
    </div>
  )
}
