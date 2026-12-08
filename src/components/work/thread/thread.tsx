import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react"
import { TbPlayerPlayFilled, TbPlayerStopFilled } from "react-icons/tb"
import { CLIPS, still } from "@/components/work/claude/media"
import { ClipBox, Demo, warmDemo } from "@/components/work/thread/demo"
import { PEOPLE, THREAD } from "@/components/work/thread/script"
import shots from "@/components/work/thread/shots.json"
import type { Item, Tap, Who, Work } from "@/components/work/thread/script"

// The thread itself: an iMessage conversation that plays from its first
// message to its last (typing dots before the other side's, Leo's own
// simply sent), or, stopped, is all there to scroll through. Styled by
// `.im-*` in src/imessage.css. There is no field at the foot and Leo's
// messages are not typed out (Leo, 2026-12-08: "we dont need the typing or
// this whole section").

const SIZES = shots as Record<string, Array<number> | undefined>

/** How long the other side's dots show before a message this long. */
const dots = (text: string) => Math.min(1900, 700 + text.length * 22)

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

export function Thread() {
  // How many of the thread's items are there, and whether it is playing.
  const [count, setCount] = useState(0)
  const [mode, setMode] = useState<"play" | "all">("play")
  const [run, setRun] = useState(0)
  // The other side typing.
  const [typing, setTyping] = useState<Exclude<Who, "leo"> | null>(null)
  const [open, setOpen] = useState<Work | null>(null)
  const [clip, setClip] = useState<number | null>(null)

  // The thread waits while something is open over it, or the tab is out
  // of sight.
  const held = useRef(false)
  useEffect(() => {
    held.current = open !== null || clip !== null
  }, [open, clip])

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
        if (!held.current && !document.hidden) left -= 40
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
        if (item.kind === "time") {
          setCount(i + 1)
          await sleep(300)
          continue
        }
        if (item.from !== "leo") {
          setTyping(item.from)
          await sleep(dots(item.text))
          if (!live()) return
          setTyping(null)
        }
        setCount(i + 1)
        // Time to read it before the next: longer for longer texts, and
        // for attachments.
        await sleep(
          item.kind === "text"
            ? Math.min(2600, 700 + item.text.length * 24) +
                (item.taps ? 600 : 0)
            : 1900
        )
      }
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
    const away = (e: Event) => {
      if (e instanceof WheelEvent && e.deltaY >= 0) return
      follow.current = false
    }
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
    window.addEventListener("scroll", near, { passive: true })
    box?.addEventListener("scroll", near, { passive: true })
    return () => {
      window.removeEventListener("wheel", away)
      window.removeEventListener("wheel", hand)
      window.removeEventListener("touchmove", away)
      window.removeEventListener("scroll", near)
      box?.removeEventListener("scroll", near)
    }
  }, [])
  useLayoutEffect(() => {
    // (The newest message, not the thread's own foot: the thread is as
    // tall as the window from the start, and its foot is below it.)
    const el = list.current?.lastElementChild
    if (mode !== "play" || !follow.current || !el) return
    if (el.getBoundingClientRect().bottom > floorOf(phone.current) - 48)
      el.scrollIntoView({ block: "end", behavior: "smooth" })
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
                  <div className="im-b" data-tail={last ? "" : undefined}>
                    <Words text={item.text} />
                    <Taps taps={item.taps} play={play} />
                  </div>
                ) : item.kind === "clips" ? (
                  <div className="im-set" data-n={CLIPS.length}>
                    {CLIPS.map((c, n) => (
                      <button
                        key={c.id}
                        type="button"
                        className="im-shot im-clip"
                        style={{ backgroundColor: c.tone }}
                        onClick={() => setClip(n)}
                        aria-label={`${c.label}: play the clip`}
                      >
                        <img
                          src={still(c.id)}
                          alt=""
                          width={320}
                          height={320}
                          decoding="async"
                        />
                        <i aria-hidden />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="im-set" data-n={item.works.length}>
                    {item.works.map((work) => (
                      <button
                        key={work.slug}
                        type="button"
                        className="im-shot"
                        onClick={() => setOpen(work)}
                        onPointerEnter={() => warmDemo(work.slug)}
                        aria-label={`${work.title}: open the live demo`}
                      >
                        <img
                          src={`/work/claude/thread/${work.slug}.webp`}
                          alt={`${work.title}, from the Claude.com design system`}
                          width={SIZES[work.slug]?.[0]}
                          height={SIZES[work.slug]?.[1]}
                          decoding="async"
                        />
                      </button>
                    ))}
                    <Taps taps={item.taps} play={play} />
                  </div>
                )}
                {mine && i === items.length - 1 && !play && (
                  <span className="im-status">Delivered</span>
                )}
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
