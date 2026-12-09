import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import { TbChevronLeft, TbChevronRight } from "react-icons/tb"
import type { StagePart, StageProject } from "@/components/stage/types"
import { animated, still, stream } from "@/components/work/claude/media"
import { useNestedScroll } from "@/components/work/nested-scroll"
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
  const [at, setAt] = useState(0)
  // Which of a segment's parts shows, kept per segment for the visit.
  const [picks, setPicks] = useState<Record<string, number>>({})
  const segment = segments[at]
  const pick = Math.min(picks[segment.slug] ?? 0, segment.parts.length - 1)
  const part = segment.parts[pick]

  const go = (to: number) =>
    setAt(Math.max(0, Math.min(segments.length - 1, to)))

  // ← and → step through the timeline, outside fields.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const el = e.target as HTMLElement | null
      if (el?.closest("input, textarea, select, [contenteditable]")) return
      if (e.key === "ArrowRight")
        setAt((i) => Math.min(segments.length - 1, i + 1))
      if (e.key === "ArrowLeft") setAt((i) => Math.max(0, i - 1))
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [segments.length])

  // Nothing is said beside a figure here.
  const sink = useMemo(() => ({ tell: () => {}, quiet: true }), [])

  // A new part starts from its top.
  const view = useRef<HTMLDivElement>(null)
  useEffect(() => {
    view.current?.scrollTo({ top: 0 })
  }, [part.slug])

  // A part taller than the Stage scrolls inside it, for a visitor who has
  // clicked in, as everywhere else on the site (nested-scroll.ts; Leo,
  // 2026-12-09: "Scroll inside"). At rest a wheel over the Stage scrolls
  // the page.
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  useNestedScroll(box)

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
                  onClick={() =>
                    setPicks((had) => ({ ...had, [segment.slug]: i }))
                  }
                >
                  {p.name}
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
          {!part.clip && <Themes />}
        </div>

        <div ref={view} className="stg-view" data-scaled>
          <NoteSinkProvider value={sink}>
            <FlatProvider value>
              <Suspense fallback={null}>
                <Shown key={part.slug} part={part} />
              </Suspense>
            </FlatProvider>
          </NoteSinkProvider>
        </div>

        <div className="stg-foot">
          <ol className="stg-line" aria-label="Timeline">
            {segments.map((s, i) => (
              <li key={s.slug}>
                <button
                  type="button"
                  aria-label={s.title}
                  aria-current={i === at ? "step" : undefined}
                  data-done={i < at ? "" : undefined}
                  title={s.title}
                  onClick={() => go(i)}
                />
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

function Shown({ part }: { part: StagePart }) {
  if (part.clip) return <Clip {...part.clip} />
  const Live = LIVE[part.slug] as (typeof LIVE)[string] | undefined
  return Live ? <Live /> : null
}

/** One of the studio's clips, filling the Stage's view. */
function Clip({
  id,
  ratio,
  label,
  tone,
}: {
  id: string
  ratio: number
  label: string
  tone: string
}) {
  const video = useRef<HTMLVideoElement>(null)
  const [streams, setStreams] = useState(true)
  useEffect(() => {
    const el = video.current
    if (!el) return
    if (!el.canPlayType("application/vnd.apple.mpegurl")) {
      void Promise.resolve().then(() => setStreams(false))
      return
    }
    el.src = stream(id)
    el.play().catch(() => {})
  }, [id])
  return (
    <div
      className="stg-clip"
      style={{ "--ratio": ratio, background: tone } as React.CSSProperties}
    >
      <img src={still(id)} alt="" aria-hidden />
      {streams ? (
        <video
          ref={video}
          aria-label={label}
          muted
          loop
          playsInline
          onError={() => setStreams(false)}
        />
      ) : (
        <img src={animated(id).replace("width=640", "width=960")} alt={label} />
      )}
    </div>
  )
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
