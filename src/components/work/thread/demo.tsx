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
import type { FigureNote } from "@/components/work/claude/figure-notes"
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

const LIVE: Record<string, React.LazyExoticComponent<() => React.ReactNode>> = {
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
  pricing: part(
    () => import("@/components/work/claude/pages/templates/pricing"),
    "PricingDoc"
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
        <Dialog.Popup className="imd im">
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
    <>
      <div className="imd-hold">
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
          <Dialog.Close className="imd-done">Done</Dialog.Close>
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
    </>
  )
}
