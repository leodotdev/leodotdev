import { flushSync } from "react-dom"
import { wave } from "@/lib/wave"
import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import { TbChevronLeft, TbChevronRight } from "react-icons/tb"
import type { StagePart, StageProject } from "@/components/stage/types"
import { FreeScroll } from "@/components/work/nested-scroll"
import { NoteSinkProvider } from "@/components/work/claude/note-sink"
import { FlatProvider } from "@/components/work/claude/parts"
import { ThemeProvider, usePreviewTheme } from "@/components/work/claude/ui"
import { LIVE } from "@/components/work/thread/demo"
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
  const line = useRef<HTMLOListElement>(null)
  const over = useRef(false)
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  // A change of segment is carried by the site's wave over the Stage, from
  // the segment's bar (Leo, 2026-12-09: "going from segment to segment
  // should do the wave effect on the stage"), played on or picked; a part
  // of the same segment simply changes.
  const move = (next: { at: number; pick: number }) => {
    if (next.at === at || !box) return setPos(next)
    void wave(box, () => flushSync(() => setPos(next)), {
      source: line.current?.children[next.at] ?? box,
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
    const paint = () => {
      const seg = segments[at]
      const total = seg.parts.reduce((sum, p) => sum + timeOf(p), 0)
      const before = seg.parts
        .slice(0, pick)
        .reduce((sum, p) => sum + timeOf(p), 0)
      const bar = line.current?.children[at] as HTMLElement | undefined
      bar?.style.setProperty(
        "--fill",
        String(Math.min(1, (before + spent.current) / total))
      )
    }
    paint()
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      frame = requestAnimationFrame(tick)
      const by = Math.min(100, now - last)
      last = now
      if (calm.matches || over.current || !seen || document.hidden) return
      spent.current += by
      if (spent.current < timeOf(segments[at].parts[pick])) return paint()
      spent.current = 0
      if (pick + 1 < segments[at].parts.length) setPos({ at, pick: pick + 1 })
      else if (at + 1 < segments.length) mover.current({ at: at + 1, pick: 0 })
      else {
        // The end: it rests on the last part, its bar full.
        spent.current = timeOf(segments[at].parts[pick])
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

  // Nothing is said beside a figure here.
  const sink = useMemo(() => ({ tell: () => {}, quiet: true }), [])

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
                  title={s.title}
                  onClick={() => go(i)}
                >
                  <i />
                </button>
              </li>
            ))}
          </ol>
          <div className="stg-steps">
            <button
              type="button"
              aria-label="Previous"
              disabled={at === 0}
              onClick={() => go(at - 1)}
            >
              <TbChevronLeft aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next"
              disabled={at === segments.length - 1}
              onClick={() => go(at + 1)}
            >
              <TbChevronRight aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <p className="stg-cap">
        {segment.caption ?? part.name}
        <span aria-hidden> · </span>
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
