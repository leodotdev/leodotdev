import { Dialog } from "@base-ui/react/dialog"
import {
  Suspense,
  lazy,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { NoteSinkProvider } from "@/components/work/claude/note-sink"
import { FlatProvider } from "@/components/work/claude/parts"
import { ThemeProvider, usePreviewTheme } from "@/components/work/claude/ui"
import { cn } from "@/lib/utils"
import type { FigureNote } from "@/components/work/claude/figure-notes"
import { TbChevronLeft, TbChevronRight } from "react-icons/tb"
import { CLIPS, animated, still, stream } from "@/components/work/claude/media"
import type { Work } from "@/components/work/thread/script"

// A piece of the work, full screen: the docs' own part, live, with its demo
// cursor, and beside it a small thread where what the cursor's notes say
// arrives as messages (Leo, 2026-12-08: "clicking to full screen should do
// the demo cursor and annotations can be a right side mini convo thread
// (probably different on mobile)"). On a phone the thread is under the
// figure. Styled by `.imd-*` in src/imessage.css.

// The parts the thread sends, each fetched when first opened.
const part = <T extends string>(
  load: () => Promise<Record<T, () => React.ReactNode>>,
  name: T
) => lazy(() => load().then((m) => ({ default: m[name] })))

export const LIVE: Record<string, React.LazyExoticComponent<() => React.ReactNode>> = {
  typography: part(
    () => import("@/components/work/claude/pages/typography"),
    "TypographyDoc"
  ),
  buttons: part(
    () => import("@/components/work/claude/pages/buttons"),
    "ButtonsDoc"
  ),
  forms: part(() => import("@/components/work/claude/pages/forms"), "FormsDoc"),
  navigation: part(
    () => import("@/components/work/claude/pages/navigation"),
    "NavigationDoc"
  ),
  cards: part(() => import("@/components/work/claude/pages/cards"), "CardsDoc"),
  footer: part(
    () => import("@/components/work/claude/pages/headers"),
    "FooterDoc"
  ),
  heroes: part(
    () => import("@/components/work/claude/pages/heroes"),
    "HeroesDoc"
  ),
  home: part(() => import("@/components/work/claude/pages/home"), "HomeDoc"),
  color: part(() => import("@/components/work/claude/pages/color"), "ColorDoc"),
  layout: part(
    () => import("@/components/work/claude/pages/layout"),
    "LayoutDoc"
  ),
  iconography: part(
    () => import("@/components/work/claude/pages/iconography"),
    "IconographyDoc"
  ),
  menu: part(
    () => import("@/components/work/claude/pages/overlays"),
    "MenuDoc"
  ),
  tooltip: part(
    () => import("@/components/work/claude/pages/overlays"),
    "TooltipDoc"
  ),
  "claude-code": part(
    () => import("@/components/work/claude/pages/templates/claude-code"),
    "ClaudeCodeDoc"
  ),
  "customer-story": part(
    () => import("@/components/work/claude/pages/templates/customer-story"),
    "CustomerStoryDoc"
  ),
  pricing: part(
    () => import("@/components/work/claude/pages/templates/pricing"),
    "PricingDoc"
  ),
  headers: part(
    () => import("@/components/work/claude/pages/headers"),
    "HeadersDoc"
  ),
  features: part(
    () => import("@/components/work/claude/pages/heroes"),
    "FeaturesDoc"
  ),
  artifacts: part(
    () => import("@/components/work/claude/pages/artifacts"),
    "ArtifactsDoc"
  ),
  carousel: part(
    () => import("@/components/work/claude/pages/disclosure"),
    "CarouselDoc"
  ),
  tabs: part(
    () => import("@/components/work/claude/pages/disclosure"),
    "TabsDoc"
  ),
  select: part(
    () => import("@/components/work/claude/pages/disclosure"),
    "SelectDoc"
  ),
  accordion: part(
    () => import("@/components/work/claude/pages/disclosure"),
    "AccordionDoc"
  ),
  proof: part(() => import("@/components/work/claude/pages/proof"), "ProofDoc"),
  media: part(() => import("@/components/work/claude/pages/media"), "MediaDoc"),
  api: part(
    () => import("@/components/work/claude/pages/templates/api"),
    "ApiDoc"
  ),
  "customer-story-index": part(
    () =>
      import("@/components/work/claude/pages/templates/customer-story-index"),
    "CustomerStoryIndexDoc"
  ),
  "contact-sales": part(
    () => import("@/components/work/claude/pages/templates/contact-sales"),
    "ContactSalesDoc"
  ),
  "plans-max": part(
    () => import("@/components/work/claude/pages/templates/plans-max"),
    "PlansMaxDoc"
  ),
  "plans-team": part(
    () => import("@/components/work/claude/pages/templates/plans-team"),
    "PlansTeamDoc"
  ),
  "plans-enterprise": part(
    () => import("@/components/work/claude/pages/templates/plans-enterprise"),
    "PlansEnterpriseDoc"
  ),
  "solutions-ai-agents": part(
    () =>
      import("@/components/work/claude/pages/templates/solutions-ai-agents"),
    "SolutionsAiAgentsDoc"
  ),
  "solutions-coding": part(
    () => import("@/components/work/claude/pages/templates/solutions-coding"),
    "SolutionsCodingDoc"
  ),
  "solutions-customer-support": part(
    () =>
      import("@/components/work/claude/pages/templates/solutions-customer-support"),
    "SolutionsCustomerSupportDoc"
  ),
  "solutions-education": part(
    () =>
      import("@/components/work/claude/pages/templates/solutions-education"),
    "SolutionsEducationDoc"
  ),
  "solutions-financial-services": part(
    () =>
      import("@/components/work/claude/pages/templates/solutions-financial-services"),
    "SolutionsFinancialServicesDoc"
  ),
  "solutions-government": part(
    () =>
      import("@/components/work/claude/pages/templates/solutions-government"),
    "SolutionsGovernmentDoc"
  ),
}

/** Fetches a part ahead of its press (the pointer on its picture). */
export const warmDemo = (slug: string) => {
  const live = LIVE[slug] as { preload?: () => void } | undefined
  live?.preload?.()
}

export function Demo({
  work,
  close,
}: {
  work: Work | null
  close: () => void
}) {
  // (The last one shown stays drawn while the box leaves.)
  const [kept, setKept] = useState(work)
  if (work && work !== kept) setKept(work)
  return (
    <Dialog.Root open={work !== null} onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="imd-veil" />
        <Dialog.Popup className="imd im" data-no-wave>
          {kept && <Body key={kept.slug} work={kept} />}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Body({ work }: { work: Work }) {
  const Live = LIVE[work.slug]
  // What has been said so far: his opening lines, then each note as the
  // demo cursor gets to it. A note told again (the tour goes round) is not
  // said twice; it is marked as the one being shown.
  const [said, setSaid] = useState<Array<FigureNote>>([])
  const [now, setNow] = useState<string | null>(null)
  const sink = useMemo(
    () => ({
      tell: (notes: Array<FigureNote>) => {
        setSaid((had) => {
          const fresh = notes.filter(
            (note) => !had.some((h) => h.text === note.text)
          )
          return fresh.length ? [...had, ...fresh] : had
        })
        setNow(notes.length === 1 ? notes[0].text : null)
      },
    }),
    []
  )
  // His opening lines arrive one after another.
  const [opened, setOpened] = useState(0)
  useEffect(() => {
    if (opened >= work.says.length) return
    const timer = window.setTimeout(
      () => setOpened(opened + 1),
      opened ? 900 : 500
    )
    return () => window.clearTimeout(timer)
  }, [opened, work.says.length])

  // The thread keeps to its newest message.
  const list = useRef<HTMLOListElement>(null)
  useLayoutEffect(() => {
    const el = list.current
    el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
  }, [said.length, opened])

  // The press that opened the demo leaves the pointer resting over the
  // figure, which the demo cursor would take for the visitor's turn and
  // stay away. So the figure is covered until the pointer really moves.
  const [covered, setCovered] = useState(true)
  const from = useRef<[number, number] | null>(null)

  return (
    <ThemeProvider>
      <div className="imd-hold">
        <Themes />
        <div className="imd-stage" data-scaled>
          <NoteSinkProvider value={sink}>
            <FlatProvider value>
              <Suspense fallback={null}>
                <Live />
              </Suspense>
            </FlatProvider>
          </NoteSinkProvider>
        </div>
        {covered && (
          <div
            className="imd-cover"
            onPointerDown={() => setCovered(false)}
            onWheel={() => setCovered(false)}
            onPointerMove={(e) => {
              const [x, y] = (from.current ??= [e.clientX, e.clientY])
              if (Math.hypot(e.clientX - x, e.clientY - y) > 8)
                setCovered(false)
            }}
          />
        )}
      </div>
      <aside className="imd-side">
        <header className="imd-bar">
          <Dialog.Title className="imd-title">{work.title}</Dialog.Title>
          <Dialog.Close className="imd-done im-glass">Done</Dialog.Close>
        </header>
        <ol ref={list} className="imd-list" aria-live="polite">
          {work.says.slice(0, opened).map((text, i) => (
            <li key={i} className="im-row" data-from="out" data-new="">
              <div className="im-b">{text}</div>
            </li>
          ))}
          {said.map((note, i) => (
            <li
              key={note.text}
              className="im-row"
              data-from="out"
              data-new=""
              data-last={i === said.length - 1 ? "" : undefined}
              data-now={note.text === now ? "" : undefined}
            >
              <div
                className="im-b imd-note"
                data-tail={i === said.length - 1 ? "" : undefined}
              >
                {note.text}
              </div>
            </li>
          ))}
        </ol>
      </aside>
    </ThemeProvider>
  )
}

/** The theme the demo's figures wear: the system's five dots, as the docs'
    bar has them, at the top center of the figure's side (Leo, 2026-12-08:
    "we lost the option to switch subthemes, can we bring that back but to
    top center of the figure"; a demo had no way to pick one). */
function Themes() {
  const { theme, setTheme, themes } = usePreviewTheme()
  return (
    <div className="imd-themes" role="group" aria-label="Theme">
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

/**
 * One of the studio's clips, large, over the thread: the video where the
 * browser can stream it, its moving picture where it cannot, with arrows
 * (on the page and the keyboard) to the clips before and after.
 */
export function ClipBox({
  at,
  go,
}: {
  /** The clip showing, by its place in `CLIPS`, or none. */
  at: number | null
  go: (index: number | null) => void
}) {
  const [kept, setKept] = useState(at)
  if (at !== null && at !== kept) setKept(at)
  const index = kept ?? 0
  const clip = CLIPS[index]
  const step = (by: number) => go((index + by + CLIPS.length) % CLIPS.length)
  return (
    <Dialog.Root open={at !== null} onOpenChange={(open) => !open && go(null)}>
      <Dialog.Portal>
        <Dialog.Backdrop className="imd-veil" data-dark="" />
        <Dialog.Popup
          className="imc im"
          data-no-wave
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") step(-1)
            if (e.key === "ArrowRight") step(1)
          }}
        >
          <header className="imc-bar">
            <Dialog.Title className="imc-count">
              {index + 1} of {CLIPS.length}
            </Dialog.Title>
            <Dialog.Close className="imd-done im-glass">Done</Dialog.Close>
          </header>
          <div className="imc-stage">
            <button
              type="button"
              className="imc-step im-glass"
              aria-label="Previous clip"
              onClick={() => step(-1)}
            >
              <TbChevronLeft aria-hidden />
            </button>
            <ClipPlayer
              key={clip.id}
              id={clip.id}
              ratio={clip.ratio}
              label={clip.label}
            />
            <button
              type="button"
              className="imc-step im-glass"
              aria-label="Next clip"
              onClick={() => step(1)}
            >
              <TbChevronRight aria-hidden />
            </button>
          </div>
          <p className="imc-label">{clip.label}</p>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function ClipPlayer({
  id,
  ratio,
  label,
}: {
  id: string
  ratio: number
  label: string
}) {
  const video = useRef<HTMLVideoElement>(null)
  // The stream where the browser plays HLS itself; elsewhere the clip's
  // moving picture.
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
      className="imc-clip"
      style={{ "--ratio": ratio } as React.CSSProperties}
    >
      <img src={still(id)} alt="" aria-hidden />
      {streams ? (
        <video
          ref={video}
          aria-label={label}
          muted
          loop
          playsInline
          controls
          // (A browser that says it streams and then cannot.)
          onError={() => setStreams(false)}
        />
      ) : (
        <img src={animated(id).replace("width=640", "width=960")} alt={label} />
      )}
    </div>
  )
}
