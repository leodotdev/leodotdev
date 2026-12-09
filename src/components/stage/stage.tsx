import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import { TbChevronLeft, TbChevronRight } from "react-icons/tb"
import type { StagePart, StageProject } from "@/components/stage/types"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import { FreeScroll } from "@/components/work/nested-scroll"
import { NoteSinkProvider } from "@/components/work/claude/note-sink"
import { FlatProvider } from "@/components/work/claude/parts"
import { ThemeProvider, usePreviewTheme } from "@/components/work/claude/ui"
import { LIVE } from "@/components/work/thread/demo"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * The Stage (Leo, 2026-12-09, from his sketch: "the 'Stage' on the right
 * should be where all figs go, text underneath. removed project tab layout,
 * more a detailed slide show"): one box that plays a project as a timeline
 * of segments. In it: what the segment shows, live, with its demo cursor;
 * at its top left a way between the things a segment has more than one of,
 * at its top right the figures' theme dots; along its foot the timeline, a
 * bar to a segment, and back and next. Under it a caption, then the
 * segment's title and its paragraphs, which is where the project is told.
 *
 * No notes, annotations, or highlights here: the demo cursors play quiet
 * (`quiet` on the note sink) and the paragraphs carry their story.
 *
 * A rough first pass, at /stage. Styled by `.stg-*` in src/stage.css.
 */
export function Stage({ project }: { project: StageProject }) {
  const { segments } = project
  // Where the presentation is: the segment, and which of its parts.
  const [pos, setPos] = useState({ at: 0, pick: 0 })
  const segment = segments[pos.at]
  const { at } = pos
  const pick = Math.min(pos.pick, segment.parts.length - 1)
  const part = segment.parts[pick]

  // The presentation plays through on its own, as a video does (Leo,
  // 2026-12-09: "play through the entire presentation"): each part shows
  // for its time, then the next, then the next segment's first, to the end
  // of the project. The timeline's bar for the segment fills as it goes,
  // written in the frame itself. It waits while the visitor's pointer is in
  // the Stage's view or they have clicked in to scroll, while the page is
  // hidden or the Stage is off screen, and it does not play at all under
  // reduced motion.
  const spent = useRef(0)
  // Where the part's demo cursor is in its steps, once it has said.
  const cursor = useRef<{ at: number; of: number; end: boolean } | null>(null)
  const line = useRef<HTMLOListElement>(null)
  const over = useRef(false)
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  // What is on the Stage leaves to the left before the next thing comes in
  // from the right (Leo, 2026-12-09: "instead of wave effect between
  // segments, have figures within the stage stagger reveal enter from the
  // right, and exit faster less staggered to the left"; a change of segment
  // was carried by the site's wave over the Stage for a few hours). The
  // figures are a bento's tiles or the clips, or else the one figure. They
  // go quickly, a few hundredths of a second apart, each tipping a little
  // as it leaves ("a bit random and every so slightly rotatating in and
  // out"); the next ones arrive on a spring by a rule in src/stage.css as
  // they mount. Under reduced motion it simply changes.
  const leaving = useRef(0)
  const [from, setFrom] = useState<Record<string, string>>({})
  const move = (next: { at: number; pick: number }) => {
    const el = view.current
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!el || calm || (next.at === at && next.pick === pick))
      return setPos(next)
    const tiles = el.querySelectorAll<HTMLElement>(
      ".stg-bento > [data-figure], .stg-clip"
    )
    const figures = tiles.length
      ? [...tiles]
      : ([...el.children] as Array<HTMLElement>)
    const mine = ++leaving.current
    // Where they fly off to, on the left, is another place each time, and
    // so is where the next ones fly in from, on the right (Leo,
    // 2026-12-09: "fly the figures in from a different place on the right
    // each time, and fly away to a different place on the left").
    const out = {
      x: -(70 + Math.random() * 90),
      y: (Math.random() * 2 - 1) * 90,
    }
    const start = {
      "--fx": `${Math.round(70 + Math.random() * 110)}px`,
      "--fy": `${Math.round((Math.random() * 2 - 1) * 110)}px`,
      "--fr": `${((Math.random() * 2 - 1) * 2.5).toFixed(2)}deg`,
    }
    // Each goes its own way a little: turned a degree or three, up or
    // down a few pixels, and not quite in step.
    const any = (span: number) => (Math.random() * 2 - 1) * span
    let wait = 0
    const gone = figures.map((figure, i) => {
      if (i) wait += 14 + Math.random() * 16
      return figure.animate(
        {
          opacity: [1, 0],
          translate: [
            "0 0",
            `${(out.x + any(14)).toFixed(1)}px ${(out.y + any(16)).toFixed(1)}px`,
          ],
          rotate: ["0deg", `${(any(2) + out.y / 40).toFixed(2)}deg`],
          scale: [1, 0.95],
        },
        {
          duration: 220,
          delay: Math.min(wait, 120),
          easing: "cubic-bezier(0.23, 1, 0.32, 1)",
          fill: "forwards",
        }
      )
    })
    // (A timer as well: a page out of sight does not run its animations.)
    const done = new Promise((r) => setTimeout(r, 420))
    void Promise.race([
      Promise.allSettled(gone.map((a) => a.finished)),
      done,
    ]).then(() => {
      // (A later press has taken over.)
      if (mine !== leaving.current) return
      setFrom(start)
      setPos(next)
    })
  }
  const mover = useRef(move)
  useEffect(() => {
    mover.current = move
  })
  const go = (to: number, toPick = 0) => {
    spent.current = 0
    move({ at: Math.max(0, Math.min(segments.length - 1, to)), pick: toPick })
  }
  useEffect(() => {
    if (!box) return
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    let seen = true
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
    })
    watch.observe(box)
    // How far through its part the Stage shows, 0 to 1.
    let through = 0
    const paint = () => {
      const seg = segments[at]
      const total = seg.parts.reduce((sum, p) => sum + timeOf(p), 0)
      const before = seg.parts
        .slice(0, pick)
        .reduce((sum, p) => sum + timeOf(p), 0)
      const bar = line.current?.children[at] as HTMLElement | undefined
      bar?.style.setProperty(
        "--fill",
        String(
          Math.min(1, (before + through * timeOf(seg.parts[pick])) / total)
        )
      )
    }
    cursor.current = null
    paint()
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      frame = requestAnimationFrame(tick)
      const by = Math.min(100, now - last)
      last = now
      if (calm.matches || over.current || !seen || document.hidden) return
      spent.current += by
      const time = timeOf(segments[at].parts[pick])
      // A part with a demo cursor goes by the cursor (Leo, 2026-12-09:
      // "this should fill/progress as the demo cursor advances"): the bar
      // fills a step at a time, gliding to each, and the part is over when
      // the cursor's round is, or after a minute and a half whatever the
      // cursor is doing. A part without one goes by its time.
      const told = cursor.current
      let done: boolean
      if (told) {
        const to = told.at / told.of
        through += (to - through) * Math.min(1, by / 260)
        done = (told.end && to - through < 0.01) || spent.current > LONGEST
      } else {
        through = spent.current / time
        done = spent.current >= time
      }
      if (!done) return paint()
      spent.current = 0
      cursor.current = null
      if (pick + 1 < segments[at].parts.length)
        mover.current({ at, pick: pick + 1 })
      else if (at + 1 < segments.length) mover.current({ at: at + 1, pick: 0 })
      else {
        // The end: it rests on the last part, its bar full.
        spent.current = time
        through = 1
        paint()
      }
    })
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
    }
  }, [box, segments, at, pick])

  // ← and → step through the timeline, outside fields.
  const step = useRef(go)
  useEffect(() => {
    step.current = go
  })
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const el = e.target as HTMLElement | null
      if (el?.closest("input, textarea, select, [contenteditable]")) return
      if (e.key === "ArrowRight") step.current(at + 1)
      if (e.key === "ArrowLeft") step.current(at - 1)
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [at])

  // Nothing is said beside a figure here; its cursor only says how far
  // through its steps it is, for the timeline.
  // One demo cursor to a segment (Leo, 2026-12-09: "should be 1 demo
  // cursor per segment, if a segment has tabs the demo cursor should
  // itself go click them to go to the next example", and "it would be
  // neat if the demo cursor also switched subthemes on occasion"): a
  // part's cursor ends its round by going up to the next part's name and
  // pressing it, and in some parts it goes to a theme dot half way
  // through. The figure's own cursor cannot leave its figure, so the
  // Stage has one of its own for the trip (`.stg-hand`): the figure's
  // hands over where it is, and comes back in when the trip is done.
  const hand = useRef<HTMLImageElement>(null)
  const where = useRef({ at, pick, parts: segment.parts.length })
  useEffect(() => {
    where.current = { at, pick, parts: segment.parts.length }
  })
  const themed = useRef(new Map<string, boolean>())
  const sink = useMemo(
    () => ({
      tell: () => {},
      quiet: true,
      weave: (steps: Array<DemoStep>) => {
        const now = where.current
        if (steps.length < 2) return steps
        const key = `${now.at}:${now.pick}`
        // (About one part in two, settled once for the part.)
        if (!themed.current.has(key))
          themed.current.set(key, Math.random() < 0.5)
        const list = [...steps]
        if (themed.current.get(key) && steps.length > 3)
          list.splice(Math.ceil(steps.length / 2), 0, {
            on: "",
            out: "theme",
          })
        if (now.pick + 1 < now.parts) list.push({ on: "", out: "next" })
        return list
      },
      reach: async (what: string, start: { x: number; y: number }) => {
        const tip = hand.current
        const top = tip?.closest(".stg-box")
        if (!tip || !top) return
        const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
        let to: HTMLElement | null = null
        if (what === "next")
          to = top.querySelector<HTMLElement>(
            '.stg-parts button[aria-pressed="true"] + button'
          )
        else {
          const dots = [
            ...top.querySelectorAll<HTMLElement>(
              '.stg-themes button[aria-pressed="false"]'
            ),
          ]
          to = dots[Math.floor(Math.random() * dots.length)] ?? null
        }
        if (!to) return
        const ground = top.getBoundingClientRect()
        const goal = to.getBoundingClientRect()
        const place = (x: number, y: number) =>
          `${Math.round(x - ground.left)}px ${Math.round(y - ground.top)}px`
        tip.src = "/cursors/arrow.svg"
        tip.style.transition = "none"
        tip.style.translate = place(start.x, start.y)
        tip.style.opacity = "1"
        // (Drawn there before it sets off.)
        void tip.offsetWidth
        tip.style.transition = ""
        tip.style.translate = place(
          goal.left + goal.width / 2,
          goal.top + goal.height / 2
        )
        await wait(620)
        tip.src = "/cursors/pointer.svg"
        to.dataset.state = "hover"
        await wait(260)
        delete to.dataset.state
        to.click()
        await wait(what === "next" ? 200 : 700)
        tip.style.opacity = "0"
      },
      step: (now: number, of: number) => {
        if (of < 2) return
        // (A round once over stays over: the cursor starts its next a
        // moment later, and the Stage is on its way by then.)
        const end = cursor.current?.end || now >= of
        cursor.current = { at: end ? of : now, of, end }
      },
    }),
    []
  )

  // A new part starts from its top.
  const view = useRef<HTMLDivElement>(null)
  useEffect(() => {
    view.current?.scrollTo({ top: 0 })
  }, [part.slug])

  // A part taller than the Stage scrolls inside it, straight away, and so
  // does anything that scrolls inside a figure here: no click to scroll
  // (Leo, 2026-12-09: "remove click to scroll juast have nested scrolling
  // in the stage").

  return (
    <ThemeProvider accent={project.accent}>
      <div ref={setBox} className="stg-box" data-no-wave>
        <div className="stg-top">
          {segment.parts.length > 1 ? (
            <div
              className="stg-parts"
              role="group"
              aria-label={`${segment.title}, its parts`}
            >
              {segment.parts.map((p, i) => (
                <button
                  key={p.slug}
                  type="button"
                  aria-pressed={i === pick}
                  onClick={() => go(at, i)}
                >
                  {p.name}
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
          {!part.plain && <Themes />}
        </div>

        <div
          ref={view}
          className="stg-view"
          data-scaled
          // A bento stacked on a phone is taller than the Stage: its demo
          // cursor scrolls this box to the tile it is going to.
          data-demo-scroll={part.view ? "" : undefined}
          // (Where this part's figures fly in from: `stg-in`.)
          style={from}
          onPointerEnter={() => (over.current = true)}
          onPointerLeave={() => (over.current = false)}
        >
          <FreeScroll value>
            <NoteSinkProvider value={sink}>
              <FlatProvider value>
                <Suspense fallback={null}>
                  <Shown key={part.slug} part={part} />
                </Suspense>
              </FlatProvider>
            </NoteSinkProvider>
          </FreeScroll>
        </div>

        <img
          ref={hand}
          className="stg-hand"
          src="/cursors/arrow.svg"
          alt=""
          aria-hidden
        />

        <div className="stg-foot">
          <ol ref={line} className="stg-line" aria-label="Timeline">
            {segments.map((s, i) => (
              <li
                key={s.slug}
                // A bar is as long as its segment plays for.
                style={{
                  flexGrow: s.parts.reduce((sum, p) => sum + timeOf(p), 0),
                }}
              >
                <button
                  type="button"
                  aria-label={s.title}
                  aria-current={i === at ? "step" : undefined}
                  data-done={i < at ? "" : undefined}
                  data-name={s.title}
                  onClick={() => go(i)}
                >
                  <i />
                </button>
              </li>
            ))}
          </ol>
          {/* Back and next are the site's own pill buttons, with its hover
              wave, on a press too (Leo,
              2026-12-09: "left right chevron should be our regular button
              components, with wave effect hover and click"). */}
          <div className="stg-steps">
            <Button
              variant="pill"
              className="w-[38px] px-0"
              aria-label="Previous"
              disabled={at === 0}
              data-wave
              data-wave-click
              onClick={() => go(at - 1)}
            >
              <TbChevronLeft aria-hidden />
            </Button>
            <Button
              variant="pill"
              className="w-[38px] px-0"
              aria-label="Next"
              disabled={at === segments.length - 1}
              data-wave
              data-wave-click
              onClick={() => go(at + 1)}
            >
              <TbChevronRight aria-hidden />
            </Button>
          </div>
        </div>
      </div>

      <p className="stg-cap">
        {/* A bento's tiles are named in the tiles; the Stage's own caption
            is short: what is showing where that needs saying, and the
            segment's number. */}
        {(segment.caption ?? (part.view ? null : part.name)) && (
          <>
            {segment.caption ?? part.name}
            <span aria-hidden> · </span>
          </>
        )}
        {String(at + 1).padStart(2, "0")} /{" "}
        {String(segments.length).padStart(2, "0")}
      </p>

      <div className="stg-text">
        <h2 className="font-semibold">{segment.title}</h2>
        {segment.text.map((text) => (
          <p key={text} className="text-pretty">
            {text}
          </p>
        ))}
      </div>
    </ThemeProvider>
  )
}

/** How long a part shows before the presentation moves on, in ms. */
const timeOf = (part: StagePart) => part.time ?? 16000
/** The longest a part waits on its demo cursor. */
const LONGEST = 90000

function Shown({ part }: { part: StagePart }) {
  if (part.view) return <part.view />
  const Live = LIVE[part.slug] as (typeof LIVE)[string] | undefined
  return Live ? <Live /> : null
}

/** The figures' theme dots, at the Stage's top right. */
function Themes() {
  const { theme, setTheme, themes } = usePreviewTheme()
  return (
    <div className="stg-themes" role="group" aria-label="Theme">
      {themes.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          data-theme={id}
          aria-label={`${name} theme`}
          aria-pressed={theme === id}
          title={name}
          onClick={(e) => setTheme(id, e)}
          className={cn(
            "cds h-5 w-5 rounded-full outline outline-1 -outline-offset-1 outline-[color:var(--cds-border-2)] [corner-shape:round]",
            theme === id && "outline-2 outline-offset-1 outline-tint"
          )}
        />
      ))}
    </div>
  )
}
