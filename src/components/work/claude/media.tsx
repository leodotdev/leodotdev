import { useEffect, useRef, useState } from "react"
import { TbPlayerPauseFilled, TbPlayerPlayFilled } from "react-icons/tb"
import { useHydrating } from "@/lib/hydrating"
import { cn } from "@/lib/utils"
import { afterWave, inPageWave } from "@/lib/wave"

// The film strip at the top of the Overview tab: short clips of the finished
// site, streamed from Mux (HLS only: there are no MP4 files). Chrome and Safari
// play HLS natively; a browser that cannot gets Mux's animated WebP instead.
// A strip can hold still pictures too (the Anthropic overview's), from a URL.
//
// A tile is filled with its picture's own color until the picture is there,
// and the picture fades in over it (Leo, 2026-11-30: "go with the clip's own
// color"), so a strip has its shape from the first frame and is not a band
// of empty boxes. A tile's `tone` is the average color of its poster (Mux's
// frame at one second, or the still itself), worked out once and written
// here; the average, since the single commonest color was often a small
// thing in the picture (a phone's dark screen in front of a shelf of books).
//
// A page arriving in a wave arrives as its colors, and its pictures load in
// from there once the wave has ended (Leo, 2026-11-30: "i'd rather they're
// just solid skeleton color when i arrive, and load from there"). Before,
// the wave pictured the strip with its posters in place, and what came after
// it (a clip starting, a picture decoding again) read as the strip loading
// a second time.

export type Clip = {
  /** Mux playback id. */
  id: string
  /** Width over height. */
  ratio: number
  /** The picture's average color, which fills its tile until it arrives. */
  tone: string
  label: string
}

type Still = {
  /** The picture's URL, on an image host that takes a `w` width parameter. */
  src: string
  /** Width over height. */
  ratio: number
  /** The picture's average color, which fills its tile until it arrives. */
  tone: string
  label: string
}

/** One tile of a strip: a clip or a still picture. */
export type StripItem = Clip | Still

export const CLIPS: Array<Clip> = [
  {
    id: "JH7L315NR8Mi6SR02ROb2ceyJ02IA1eiUN5MhZXPozKcQ",
    ratio: 1,
    tone: "#ebeae1",
    label: "Animation of nodes orbiting the Claude logo",
  },
  {
    id: "HlqIABnn7Ep3C822n025ZWcch3xAELze02akBBHh2Z2OY",
    ratio: 205 / 256,
    tone: "#705e43",
    label: "The Claude home page and Claude Code page on a phone",
  },
  {
    id: "3YSvLlMDelxWYozn2OCAimIRsiDQQesnkA2lO56zHnw",
    ratio: 4 / 5,
    tone: "#726c5f",
    label: "Book pages with notes in their margins",
  },
  {
    id: "YKYyV7jlcmAyZxd2T00L7glvC0102mY6oBfemNFE4cR8DI",
    ratio: 9 / 16,
    tone: "#6a5e53",
    label: "Marginalia layouts in the Figma file",
  },
  {
    id: "nDpPrhENdWP9gyxeApPK9wkA9yOEeSB02CQn73tXcaQk",
    ratio: 512 / 341,
    tone: "#79866b",
    label: "The home page hero animation on a laptop",
  },
  {
    id: "i3xt2kiChcK7P9VPCXc00pyd6hLdHb48DjMtW2kKX8zg",
    ratio: 1,
    tone: "#e6e6e5",
    label: "The prompt box, generated code and prompt carousels",
  },
  {
    id: "mkRZ00eREWJYkTL011m7PN1N7dW6SIGeCAN3ycjKfKkA00",
    ratio: 16 / 9,
    tone: "#101110",
    label: "A scroll through the design system's Figma file",
  },
]

export const stream = (id: string) =>
  `https://stream.mux.com/${id}.m3u8?min_resolution=720p`
export const still = (id: string) =>
  `https://image.mux.com/${id}/thumbnail.webp?width=640&time=1`
export const animated = (id: string) =>
  `https://image.mux.com/${id}/animated.webp?width=640&fps=15`

// The tile's own box, as tall as the strip, as wide as its ratio makes it.
// Its background is its picture's tone, set on the tile.
const TILE =
  "relative h-64 shrink-0 overflow-hidden rounded-[20px] outline outline-1 -outline-offset-1 outline-border md:h-96"

// A tile's picture: clear until it has arrived, then faded in over the tone.
const PICTURE =
  "size-full object-cover transition-opacity duration-300 ease-out motion-reduce:transition-none"

/** Settles once a picture has loaded, or has failed to. */
const loaded = (img: HTMLImageElement) =>
  new Promise<void>((done) => {
    if (img.complete) return done()
    img.addEventListener("load", () => done(), { once: true })
    img.addEventListener("error", () => done(), { once: true })
  })

/**
 * A tile's picture, in two steps. `landed`: the page is on screen and not
 * being carried in by a wave, which is when the picture is given its
 * address; until then it has none, so the wave neither shows it nor waits
 * for it (it waits for every picture near the window). `arrived`: the
 * picture has loaded, which is when it fades in. `key` says which picture
 * the tile is drawing, so a change of it is waited for afresh. A picture
 * named in `ahead` is fetched off the page while the wave plays, so it is
 * in the browser's cache by the time it is asked for.
 */
export function usePicture(key: string, ahead?: string) {
  const picture = useRef<HTMLImageElement>(null)
  // Taking over the server's HTML, the picture has the address the server
  // wrote, whatever is playing by then.
  const hydrating = useHydrating()
  const [landed, setLanded] = useState(() => hydrating || !inPageWave())
  const [arrived, setArrived] = useState(false)

  useEffect(() => {
    const img = picture.current
    if (landed || !img) return
    if (ahead) {
      const early = new Image()
      early.crossOrigin = "anonymous"
      early.src = ahead
    }
    return afterWave(img, () => setLanded(true))
  }, [landed, ahead])

  useEffect(() => {
    const img = picture.current
    if (!landed || !img) return
    let live = true
    let stop = () => {}
    void loaded(img).then(() => {
      // Not under a wave still playing: the first visit's wave pictures a
      // page whose pictures already have their addresses (the server wrote
      // them), and they come in after it like any other arrival's.
      if (live) stop = afterWave(img, () => setArrived(true))
    })
    return () => {
      live = false
      stop()
    }
  }, [landed, key])

  return { picture, landed, arrived }
}

/** A still picture, at the widths its tile can be drawn at. */
function StillTile({ picture }: { picture: Still }) {
  const sized = (w: number) => `${picture.src}?w=${w}&auto=format`
  const { picture: img, landed, arrived } = usePicture(picture.src)
  return (
    <li
      className={TILE}
      style={{ aspectRatio: picture.ratio, backgroundColor: picture.tone }}
    >
      <img
        ref={img}
        src={landed ? sized(1280) : undefined}
        srcSet={
          landed
            ? [640, 1280, 1920].map((w) => `${sized(w)} ${w}w`).join(", ")
            : undefined
        }
        // As wide as the tile: 384px tall from 768px, 256px below.
        sizes={`(min-width: 768px) ${Math.round(picture.ratio * 384)}px, ${Math.round(picture.ratio * 256)}px`}
        alt={picture.label}
        loading="lazy"
        decoding="async"
        draggable={false}
        // Left out of a wave's copy of the page: the host refuses this
        // site's origin, so the copy cannot have the picture and only
        // logged an error for trying. The tile shows its color there.
        data-dw-ignore
        className={cn(PICTURE, !arrived && "opacity-0")}
      />
    </li>
  )
}

// The site's hover wave is for its own chrome, not for a button on a video.
const quiet = { "data-wave-hover": "off", "data-wave-manual": true } as const

function ClipTile({ clip }: { clip: Clip }) {
  const ref = useRef<HTMLVideoElement>(null)
  // "video" plays the stream; "image" is the fallback for a browser without HLS.
  const [mode, setMode] = useState<"video" | "image">("video")
  const [playing, setPlaying] = useState(false)
  // Set once the visitor uses the button, so scrolling no longer overrides them.
  const held = useRef(false)
  // The tile's picture: the clip's poster under the video, or the image a
  // browser without HLS gets in its place.
  const { picture, landed, arrived } = usePicture(
    `${clip.id} ${mode}`,
    still(clip.id)
  )

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (!video.canPlayType("application/vnd.apple.mpegurl")) {
      setMode("image")
      return
    }
    // On a page arriving in a wave the stream waits for the wave to end
    // (`afterWave`): several clips starting to load and decode at once took
    // frames from the wave (Leo, 2026-11-29: the wave to a work page "isnt
    // as smooth or performant as id expect").
    let observer: IntersectionObserver | null = null
    const stop = afterWave(video, () => {
      video.src = stream(clip.id)
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
      // Play only while most of the clip is on screen.
      observer = new IntersectionObserver(
        ([entry]) => {
          if (held.current) return
          if (entry.isIntersecting) video.play().catch(() => {})
          else video.pause()
        },
        { threshold: 0.6 }
      )
      observer.observe(video)
    })
    return () => {
      stop()
      observer?.disconnect()
    }
  }, [clip.id])

  const toggle = () => {
    const video = ref.current
    if (!video) return
    held.current = true
    if (video.paused) video.play().catch(() => {})
    else video.pause()
  }

  return (
    <li
      className={TILE}
      style={{ aspectRatio: clip.ratio, backgroundColor: clip.tone }}
    >
      {mode === "video" ? (
        <>
          {/* The poster is a picture of its own under the video, and the
              video has none: WebKit takes a video's poster away the moment
              the clip is told to play and shows nothing until its first
              frame, so each tile went back to its bare color, as if the
              strip were loading a second time (Leo, 2026-11-30: "they
              flash to solid colors and start loading in, almost like theyre
              being refreshed"). A video with nothing to show is clear, so
              the picture shows through it until the clip has a frame. */}
          <img
            ref={picture}
            src={landed ? still(clip.id) : undefined}
            crossOrigin="anonymous"
            alt=""
            aria-hidden
            decoding="async"
            draggable={false}
            className={cn("absolute inset-0", PICTURE, !arrived && "opacity-0")}
          />
          <video
            ref={ref}
            aria-label={clip.label}
            crossOrigin="anonymous"
            preload="none"
            muted
            loop
            playsInline
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="relative size-full object-cover"
          />
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause video" : "Play video"}
            className="absolute right-3 bottom-3 flex size-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-black/70"
            {...quiet}
          >
            {playing ? (
              <TbPlayerPauseFilled aria-hidden className="size-3.5" />
            ) : (
              <TbPlayerPlayFilled aria-hidden className="size-3.5" />
            )}
          </button>
        </>
      ) : (
        <picture>
          {landed && (
            <source
              media="(prefers-reduced-motion: reduce)"
              srcSet={still(clip.id)}
            />
          )}
          <img
            ref={picture}
            src={landed ? animated(clip.id) : undefined}
            alt={clip.label}
            loading="lazy"
            draggable={false}
            className={cn(PICTURE, !arrived && "opacity-0")}
          />
        </picture>
      )}
    </li>
  )
}

// The strip's own slow drift, in pixels per second, and how long it leaves the
// visitor alone after they scroll, drag or tap it, in milliseconds.
const DRIFT = 24
const HOLD = 4000

/**
 * What makes a row of tiles a strip: it drifts sideways on its own, scrolls
 * by touch or trackpad, and can be grabbed with the mouse and thrown. The
 * drift starts once the page has landed, after the wave that carried it in
 * (Leo, 2026-12-03: "once they load (and after the wave effect probably)
 * all hscrolls should auto scroll"), and runs from the row's start to its
 * end, where it stops: the row does not go round ("lets actually get rid
 * of the looping"; until that day it was endless both ways, a tile out of
 * sight on the long side moving to the other end). The drift stops under
 * the mouse, while the keyboard is inside the row and for a while after any
 * touch, wheel or drag, after which it carries on from wherever the row was
 * left; it never runs for a visitor who asked for reduced motion. A row
 * whose text can be selected (no `select-none` on it) leaves a press on
 * words to the selection, and a press on a button to the button. Put
 * `strip` on the row's `<ul>` and draw `items` in it, in their order, each
 * keyed. Every row of pictures that scrolls sideways uses it: the docs'
 * clips, /work/amo's research, /work/stickers' deck, and the two projects'
 * Explorations.
 */
export function useDriftStrip<T>(
  all: Array<T>,
  /** A box round the row (a selector for one of its ancestors) in which a
   *  wheel turned up or down moves the row sideways; the Stage's strip. */
  wheelIn?: string
) {
  const strip = useRef<HTMLUListElement>(null)
  // Where the drift has got to. Kept here, not read back each frame: a
  // browser may round `scrollLeft`, and a slow drift read back would stall.
  const position = useRef(0)

  useEffect(() => {
    const row = strip.current
    if (!row) return
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    let frame = 0
    let last = 0
    let moving = false
    let hovering = false
    // The mouse has hold of the row, or has just thrown it.
    let held = false
    let stillUntil = 0
    const hold = () => {
      stillUntil = performance.now() + HOLD
    }

    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      const elapsed = Math.min(now - last, 50)
      last = now
      const max = row.scrollWidth - row.clientWidth
      if (
        hovering ||
        held ||
        now < stillUntil ||
        max <= 0 ||
        row.contains(document.activeElement)
      ) {
        moving = false
        return
      }
      // Start from wherever the visitor left the row.
      if (!moving) position.current = row.scrollLeft
      moving = true
      position.current = Math.min(
        position.current + (DRIFT * elapsed) / 1000,
        max
      )
      row.scrollLeft = position.current
    }

    // In sight, and the page landed (not while a wave is carrying it in).
    let seen = false
    let landed = false
    const start = () => {
      cancelAnimationFrame(frame)
      moving = false
      if (!seen || !landed || reduced) return
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
    const observer = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      start()
    })
    observer.observe(row)
    const unwait = afterWave(row, () => {
      landed = true
      start()
    })

    // Grab and throw, with the mouse. Touch and trackpads scroll the row
    // themselves.
    let pressed = false
    let dragging = false
    let lastX = 0
    let lastTime = 0
    let velocity = 0
    let glide = 0
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return
      if (e.target instanceof Element && e.target.closest("button")) return
      // Where the row lets its words be selected, a press on words starts
      // a selection, as anywhere else on the page, and not a grab (Leo,
      // 2026-11-23, of /work/amo's research); a press on anything else
      // still takes hold of the row.
      if (
        e.target instanceof Element &&
        getComputedStyle(e.target).userSelect !== "none" &&
        Array.from(e.target.childNodes).some(
          (node) =>
            node.nodeType === Node.TEXT_NODE &&
            Boolean(node.textContent?.trim())
        )
      )
        return
      cancelAnimationFrame(glide)
      pressed = true
      dragging = false
      held = true
      lastX = e.clientX
      lastTime = e.timeStamp
      velocity = 0
    }
    const move = (e: PointerEvent) => {
      if (!pressed) return
      const dx = e.clientX - lastX
      if (!dragging) {
        if (Math.abs(dx) < 4) return
        dragging = true
        row.setPointerCapture(e.pointerId)
        row.dataset.dragging = ""
      }
      const dt = Math.max(e.timeStamp - lastTime, 1)
      velocity = 0.8 * (dx / dt) + 0.2 * velocity
      lastX = e.clientX
      lastTime = e.timeStamp
      row.scrollLeft -= dx
    }
    const release = () => {
      held = false
      hold()
    }
    const up = (e: PointerEvent) => {
      if (!pressed) return
      pressed = false
      if (!dragging) return release()
      delete row.dataset.dragging
      // The click that follows a drag is swallowed (below); after that, clicks
      // count again.
      setTimeout(() => {
        dragging = false
      })
      // Let go while still: nothing to throw.
      if (reduced || e.timeStamp - lastTime > 80) return release()
      let before = performance.now()
      const coast = (now: number) => {
        const dt = Math.min(now - before, 50)
        before = now
        row.scrollLeft -= velocity * dt
        velocity *= Math.pow(0.95, dt / 16.7)
        if (Math.abs(velocity) > 0.02) glide = requestAnimationFrame(coast)
        else release()
      }
      glide = requestAnimationFrame(coast)
    }
    const click = (e: MouseEvent) => {
      if (!dragging) return
      e.preventDefault()
      e.stopPropagation()
    }

    // After a scroll the row did not make itself (touch, trackpad), centre it
    // once the scroll has come to rest; moving clips mid-fling would stop it.
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovering = true
    }
    const leave = () => {
      hovering = false
    }
    const taken = ["wheel", "touchstart", "touchmove", "pointerdown"]
    for (const type of taken)
      row.addEventListener(type, hold, { passive: true })
    row.addEventListener("pointerenter", enter)
    row.addEventListener("pointerleave", leave)
    row.addEventListener("pointerdown", down)
    row.addEventListener("pointermove", move)
    row.addEventListener("pointerup", up)
    row.addEventListener("pointercancel", up)
    row.addEventListener("click", click, true)

    // A wheel turned up or down over the box moves the row sideways (Leo,
    // 2026-12-10, of the Stage's strip: "scrolling up or down on the hscroll
    // overview stage should work too, hscrolling the items"). At the row's
    // two ends the wheel is the page's again, so nobody is held there, and
    // a wheel turned sideways is left to the row itself.
    const box = wheelIn ? row.closest<HTMLElement>(wheelIn) : null
    const turn = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      const max = row.scrollWidth - row.clientWidth
      const by = e.deltaY * (e.deltaMode === 1 ? 16 : 1)
      const to = Math.max(0, Math.min(max, row.scrollLeft + by))
      if (max <= 0 || Math.abs(to - row.scrollLeft) < 1) return
      e.preventDefault()
      cancelAnimationFrame(glide)
      hold()
      row.scrollLeft = to
    }
    // (Marked, so the Stage's own wheel handler leaves this row to this one.)
    if (box) row.dataset.wheelRow = ""
    box?.addEventListener("wheel", turn, { passive: false })

    return () => {
      box?.removeEventListener("wheel", turn)
      cancelAnimationFrame(frame)
      cancelAnimationFrame(glide)
      observer.disconnect()
      unwait()
      for (const type of taken) row.removeEventListener(type, hold)
      row.removeEventListener("pointerenter", enter)
      row.removeEventListener("pointerleave", leave)
      row.removeEventListener("pointerdown", down)
      row.removeEventListener("pointermove", move)
      row.removeEventListener("pointerup", up)
      row.removeEventListener("pointercancel", up)
      row.removeEventListener("click", click, true)
    }
  }, [wheelIn])

  return { strip, items: all }
}

/**
 * A row of clips that runs to the page's edges, with a credit under it: the
 * clips are the studio's, from its own case study. It drifts, loops, and
 * takes a drag as `useDriftStrip` has it.
 */
/**
 * Fetches a strip's posters ahead of the page they are on (a work row does
 * it once the pointer rests on it). A page arriving in a wave is pictured
 * before the wave sets off, and the picture waits for whatever is in it: a
 * poster still on its way from the clips' host held the wave at its start.
 * The request is the one the picture makes (CORS, no credentials), so the
 * browser's cache answers it.
 */
export function warmStrip(items: Array<StripItem> = CLIPS) {
  for (const item of items) {
    // Clips only. A still's host refuses this site's origin, so a request
    // like the poster's fails there, and which width of it the page will
    // ask for is the browser's choice.
    if (!("id" in item)) continue
    const poster = new Image()
    poster.crossOrigin = "anonymous"
    poster.src = still(item.id)
  }
}

export function MediaStrip({
  items = CLIPS,
}: {
  /** The strip's clips and pictures; the Claude docs' own by default. */
  items?: Array<StripItem>
} = {}) {
  const { strip, items: clips } = useDriftStrip(items)

  return (
    // (96px under it, before the overview's list of contents: the same on
    // every project. Leo, 2026-12-03: "bump up the gap above all overview
    // ToCs, and make them all the same across projects that have them".)
    <figure className="mb-24 flex flex-col gap-3">
      {/* No scroll snapping: it would fight the drift. */}
      <ul
        ref={strip}
        aria-label="Clips of the finished site"
        className="bleed scrollbar-hide flex cursor-grab gap-3 overflow-x-auto select-none data-[dragging]:cursor-grabbing"
      >
        {clips.map((item) =>
          "id" in item ? (
            <ClipTile key={item.id} clip={item} />
          ) : (
            <StillTile key={item.src} picture={item} />
          )
        )}
      </ul>
      <figcaption className="text-xs text-muted-foreground">
        Videos from{" "}
        <a
          className="hover:text-tint hover:underline"
          href="https://dbco.online/"
          target="_blank"
          rel="noreferrer"
        >
          Design Business Company
        </a>
      </figcaption>
    </figure>
  )
}
