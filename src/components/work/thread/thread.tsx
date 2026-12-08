import { useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  TbArrowUp,
  TbPlayerPlayFilled,
  TbPlayerStopFilled,
  TbPlus,
} from "react-icons/tb"
import { Demo, warmDemo } from "@/components/work/thread/demo"
import { PEOPLE, THREAD } from "@/components/work/thread/script"
import shots from "@/components/work/thread/shots.json"
import type { Item, Tap, Who, Work } from "@/components/work/thread/script"

// The thread itself: an iMessage group text that plays from its first
// message to its last (typing dots for the friends, Leo's own typed into
// the field and sent), or, stopped, is all there to scroll through. Styled
// by `.im-*` in src/imessage.css.

const SIZES = shots as Record<string, Array<number> | undefined>

/** How long a friend's dots show before a message this long. */
const dots = (text: string) => Math.min(1900, 650 + text.length * 22)

const initial = (who: Exclude<Who, "leo">) => PEOPLE[who].name[0]

function Avatar({ who, small }: { who: Exclude<Who, "leo">; small?: boolean }) {
  return (
    <span className="im-ava" data-who={who} data-small={small ? "" : undefined}>
      {initial(who)}
    </span>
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
  // A friend typing, and what Leo has typed into the field so far.
  const [typing, setTyping] = useState<Exclude<Who, "leo"> | null>(null)
  const [draft, setDraft] = useState("")
  const [open, setOpen] = useState<Work | null>(null)

  // The thread waits while a demo is open, or the tab is out of sight.
  const held = useRef(false)
  useEffect(() => {
    held.current = open !== null
  }, [open])

  useEffect(() => {
    if (mode !== "play") return
    const state = { live: true }
    // (Asked through a call: read directly, the checker takes it for
    // always true, since nothing in the loop itself changes it.)
    const live = () => state.live
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const sleep = async (ms: number) => {
      let left = ms
      while (live() && left > 0) {
        await new Promise((done) => window.setTimeout(done, 40))
        if (!held.current && !document.hidden) left -= 40
      }
    }
    void (async () => {
      if (still) {
        // Under reduced motion the thread is simply all there.
        await Promise.resolve()
        setCount(THREAD.length)
        setMode("all")
        return
      }
      await sleep(700)
      for (let i = 0; i < THREAD.length && live(); i++) {
        const item = THREAD[i]
        if (item.kind === "time") {
          setCount(i + 1)
          await sleep(350)
          continue
        }
        if (item.from !== "leo") {
          setTyping(item.from)
          await sleep(dots(item.text))
          if (!live()) return
          setTyping(null)
        } else if (item.kind === "text") {
          // Typed into the field, in bursts, then sent.
          let n = 0
          while (live() && n < item.text.length) {
            n = Math.min(item.text.length, n + 1 + ((n * 7) % 3))
            setDraft(item.text.slice(0, n))
            await sleep(40)
          }
          await sleep(220)
          if (!live()) return
          setDraft("")
        } else await sleep(650)
        if (!live()) return
        setCount(i + 1)
        await sleep(item.kind === "text" && !item.taps ? 520 : 1100)
      }
      if (live()) setMode("all")
    })()
    return () => {
      state.live = false
      setTyping(null)
      setDraft("")
    }
  }, [mode, run])

  // Playing, the page keeps to the newest message, unless the visitor has
  // scrolled away from it; back near the end, it follows again.
  const foot = useRef<HTMLDivElement>(null)
  const follow = useRef(true)
  useEffect(() => {
    const away = (e: Event) => {
      if (e instanceof WheelEvent && e.deltaY >= 0) return
      follow.current = false
    }
    const near = () => {
      const el = foot.current
      if (el && el.getBoundingClientRect().top < window.innerHeight + 80)
        follow.current = true
    }
    window.addEventListener("wheel", away, { passive: true })
    window.addEventListener("touchmove", away, { passive: true })
    window.addEventListener("scroll", near, { passive: true })
    return () => {
      window.removeEventListener("wheel", away)
      window.removeEventListener("touchmove", away)
      window.removeEventListener("scroll", near)
    }
  }, [])
  useLayoutEffect(() => {
    const el = foot.current
    if (mode !== "play" || !follow.current || !el) return
    if (el.getBoundingClientRect().bottom > window.innerHeight)
      el.scrollIntoView({ block: "end", behavior: "smooth" })
  }, [count, typing, mode])

  const stop = () => {
    setMode("all")
    setCount(THREAD.length)
  }
  const replay = () => {
    follow.current = true
    window.scrollTo({ top: 0, behavior: "instant" })
    setCount(0)
    setMode("play")
    setRun((n) => n + 1)
  }

  const play = mode === "play"
  const items = THREAD.slice(0, count)
  const fromOf = (item: Item | undefined) =>
    item && item.kind !== "time" ? item.from : null

  return (
    <div className="im">
      <header className="im-head">
        <span className="im-group" aria-hidden>
          <Avatar who="maya" />
          <Avatar who="sam" />
        </span>
        <span className="im-group-name">
          Maya &amp; Sam <span aria-hidden>›</span>
        </span>
        <button
          type="button"
          className="im-play"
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

      <ol className="im-list">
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
              data-last={last ? "" : undefined}
              data-new={play ? "" : undefined}
              data-tapped={item.kind !== "link" && item.taps ? "" : undefined}
            >
              {item.from !== "leo" && last && <Avatar who={item.from} small />}
              <div className="im-col">
                {item.from !== "leo" && first && (
                  <span className="im-name">{PEOPLE[item.from].name}</span>
                )}
                {item.kind === "text" ? (
                  <div className="im-b" data-tail={last ? "" : undefined}>
                    {item.text}
                    <Taps taps={item.taps} play={play} />
                  </div>
                ) : item.kind === "link" ? (
                  <a
                    className="im-link"
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="im-link-art">
                      <img
                        src="/logo-claude.svg"
                        alt=""
                        width={56}
                        height={56}
                      />
                    </span>
                    <span className="im-link-text">
                      <b>{item.title}</b>
                      <span>{item.host}</span>
                    </span>
                  </a>
                ) : (
                  <button
                    type="button"
                    className="im-shot"
                    onClick={() => setOpen(item.work)}
                    onPointerEnter={() => warmDemo(item.work.slug)}
                    aria-label={`${item.work.title}: open the live demo`}
                    style={{
                      aspectRatio: SIZES[item.work.slug]
                        ? `${SIZES[item.work.slug]![0]} / ${SIZES[item.work.slug]![1]}`
                        : "16 / 10",
                    }}
                  >
                    <img
                      src={`/work/claude/thread/${item.work.slug}.webp`}
                      alt={`${item.work.title}, from the Claude.com design system`}
                      width={SIZES[item.work.slug]?.[0]}
                      height={SIZES[item.work.slug]?.[1]}
                      decoding="async"
                    />
                    <Taps taps={item.taps} play={play} />
                  </button>
                )}
                {mine && i === items.length - 1 && !play && (
                  <span className="im-status">Delivered</span>
                )}
              </div>
            </li>
          )
        })}
        {typing && (
          <li
            className="im-row"
            data-from="in"
            data-last=""
            data-first=""
            data-new=""
          >
            <Avatar who={typing} small />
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
      <div ref={foot} className="im-foot" />

      {/* The field at the window's foot, where Leo's messages are typed.
          It is part of the picture, not a control. */}
      <div className="im-compose" aria-hidden>
        <span className="im-plus">
          <TbPlus />
        </span>
        <span className="im-field" data-empty={draft ? undefined : ""}>
          <span className="im-draft">{draft || "iMessage"}</span>
          {draft && (
            <span className="im-send">
              <TbArrowUp />
            </span>
          )}
        </span>
      </div>

      <Demo work={open} close={() => setOpen(null)} />
    </div>
  )
}
