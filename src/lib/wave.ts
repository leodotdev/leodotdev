import type * as WaveLib from "distortion-wave"
import type { DistortionWaveOptions, WaveTransition } from "distortion-wave"

let lib: typeof WaveLib | null = null
let loading: Promise<void> | null = null
const active = new Map<Element, WaveTransition>()
/** Targets whose wave is carrying a DOM change (the theme switch's page wave). */
const changing = new Set<Element>()

/** Time multiplier: above 1 is faster than the library's default. */
const SPEED = 1.6

// The library draws the glow along an element's edge at a thickness that
// swells and thins around the outline (`uneven`), in a pattern that starts
// the same way on every wave: thinnest halfway down the left edge, thickest
// at the corners. On a row or a card that thin stretch reads as a round bite
// out of the glow, always in the same place. Here the glow is one thickness
// all the way round.
//
// The band wears the local patch's thermal look (`fx: 1`): as it passes, the
// page's lightness is shown in six steps round the wave's palette, like a
// heat map. Leo picked it on 2026-12-04 from a round of looks tried in a
// temporary picker (pixels, dither, ASCII, glitch, glass, other recolorings
// by lightness, and the plain wave retuned six ways).
const DEFAULTS: DistortionWaveOptions = {
  speed: SPEED,
  uneven: 0,
  fx: 1,
}

/**
 * A wave over the whole window (the theme switch, a page arriving, a work
 * row's page) is a little different from one on an element
 * (Leo, 2026-12-07: "full viewport wave effects (global theme switching for
 * example) should be slightly different than the rest, namely it doesnt need
 * the border aspect, and I think it can speed up at the end / it can wrap up
 * a little sooner (it lingers too long)"). It leaves no glow and no line on
 * the window's edge, which is not an element's edge, and it is over once the
 * band has crossed and its sparks have gone: about 1.3s, where the outline's
 * slow clearing kept it on the page for 2.1s.
 */
const WHOLE: DistortionWaveOptions = {
  rimStrength: 0,
  hairWidth: 0,
  rimFade: 0.6,
  hairDelay: 0,
  hairFade: 0.6,
  particleLife: 1.7,
}

/** Whether an element fills the window, or near enough: nine tenths of it. */
function fillsWindow(el: Element) {
  const r = el.getBoundingClientRect()
  const w = Math.min(r.right, innerWidth) - Math.max(r.left, 0)
  const h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)
  return w > 0 && h > 0 && w * h >= innerWidth * innerHeight * 0.9
}

/**
 * A section as wide as the window (a home section's Show more, a docs tab's
 * page) is not the whole window: its wave keeps the border, along its top
 * and bottom alone, where its dividers are, since its sides are the window's
 * own (Leo, 2026-12-07: "section (experience, references) wave effects (like
 * from clicking show more) should have top and bottom wave border effects (in
 * places of their top and bottom dividers)", and the tabs the same). The
 * dividers themselves stay drawn while it plays (they were hidden for a day,
 * which he did not want). `edges` comes from the local patch of the library.
 */
function isBand(el: Element) {
  if (el === document.documentElement || el === document.body) return false
  if (el.id === "app") return false
  const r = el.getBoundingClientRect()
  return r.left <= 0.5 && r.right >= innerWidth - 0.5
}
function bandOptions(el: Element): DistortionWaveOptions {
  const r = el.getBoundingClientRect()
  // Neither edge in sight (scrolled deep into a long tab): there is no
  // border to show, so the wave wraps up as a whole-window one does.
  if (r.top < 0 && r.bottom > innerHeight) return WHOLE
  const dark = document.documentElement.classList.contains("dark")
  return { edges: "y", ...(!dark && { hairTone: 0, hairLean: 0.35 }) }
}

/**
 * The outline a wave leaves on its element, at the library's own pace. Once
 * the wave has passed, a soft glow and a thin line stay on the element's edge
 * and clear slowly, so an element with no border of its own wears one for a
 * moment. `speed` shortens every timing, these three included; multiplying
 * them by it first leaves them as long as in the original.
 *
 * The library draws the line almost white, which is right on a dark page and
 * invisible on a light one. There the line keeps more of the palette's color
 * and leans to black instead. And where the library wipes the outline away in
 * a circle growing from the wave's origin, so the side the wave started from
 * loses its outline well before the far side, here the whole outline fades
 * out together.
 * (`hairTone`, `hairLean` and `evenFade` come from the local patch of the
 * library.)
 */
export function linger(): DistortionWaveOptions {
  const dark = document.documentElement.classList.contains("dark")
  return {
    rimFade: 2.8 * SPEED,
    hairDelay: 0.45 * SPEED,
    hairFade: 2.8 * SPEED,
    evenFade: true,
    ...(!dark && { hairTone: 0, hairLean: 0.35 }),
  }
}

/**
 * The wave's colors are the site's own: the eight deeper secondary colors of
 * the Anthropic palette (src/anthropic-ds.css; Leo, 2026-11-20), in hue order
 * so the band runs from poppy through clay, pencil, olive, mineral, sky and
 * plum to fig, and round to poppy again (the library takes eight, and loops
 * them). Their pale partners (coral, peach, oat, matcha, cactus, cloud,
 * heather, orchid) are left out: in a band of light they wash the others to
 * grey. The colors are read from the page once; the library wants plain hex
 * colors, which is what those tokens hold.
 */
const PALETTE_TOKENS = [
  "poppy",
  "clay",
  "pencil",
  "olive",
  "mineral",
  "sky",
  "plum",
  "fig",
]
let palette: Array<string> | null = null
function sitePalette() {
  if (palette) return palette
  const root = getComputedStyle(document.documentElement)
  const colors = PALETTE_TOKENS.map((name) =>
    root.getPropertyValue(`--ads-${name}`).trim()
  )
  // Anything else (a token that became a mix, say) leaves the library's own palette.
  if (!colors.every((c) => /^#[0-9a-f]{6}$/i.test(c))) return null
  palette = colors
  return palette
}

/**
 * The waves switch (WaveSwitcher, beside the light switch): the distortion
 * wave plays sitewide unless a visitor turns it off. With nothing stored it
 * is on, except for anyone whose system asks for reduced motion, for whom it
 * starts off; either can switch it. Off, no wave plays at all: a change a
 * wave would carry (the light switch, a docs tab) simply happens. The pick is
 * kept in the browser, and in memory where storage is unavailable.
 */
const WAVES_KEY = "waves"
const WAVES_CHANGE = "waves-change"
let wavesPick: "on" | "off" | null = null
const stillByDefault = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches

function storedWaves() {
  try {
    const stored = localStorage.getItem(WAVES_KEY)
    if (stored === "on" || stored === "off") return stored
  } catch {
    // Storage unavailable: the pick made on this page, if any.
  }
  return wavesPick
}

/** Whether waves play: the visitor's pick, else on unless motion is reduced. */
export function wavesOn() {
  if (typeof window === "undefined") return true
  const pick = storedWaves()
  return pick ? pick === "on" : !stillByDefault()
}

/** Calls `notify` whenever `wavesOn()` may have changed, here or in another tab. */
export function subscribeWaves(notify: () => void) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)")
  window.addEventListener(WAVES_CHANGE, notify)
  window.addEventListener("storage", notify)
  motion.addEventListener("change", notify)
  return () => {
    window.removeEventListener(WAVES_CHANGE, notify)
    window.removeEventListener("storage", notify)
    motion.removeEventListener("change", notify)
  }
}

/** Turns waves on or off sitewide; off ends any wave playing. */
export function setWaves(on: boolean) {
  wavesPick = on ? "on" : "off"
  try {
    localStorage.setItem(WAVES_KEY, wavesPick)
  } catch {
    // Kept in memory for this page view.
  }
  if (!on) endEveryWave()
  window.dispatchEvent(new Event(WAVES_CHANGE))
}

/** Ends every wave playing, those carrying a change too (their change still happens). */
function endEveryWave() {
  for (const t of [...active.values()]) t.skip()
}

// Waves switched off in another tab end here at once as well.
if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key === WAVES_KEY && !wavesOn()) endEveryWave()
  })

/** Loads the WebGL wave in the browser and compiles its shaders ahead of the first use. */
export function loadWave() {
  loading ??= import("distortion-wave")
    .then((m) => {
      lib = m
      m.warmupWave()
      // The first snapshot is the slow one (it measures default styles and
      // inlines the fonts). Take a throwaway one while the page is idle so
      // the first real hover doesn't pay for it.
      const warm = () => {
        const el = document.querySelector("[data-wave]")
        if (el) void m.prepareWave(el)
      }
      if ("requestIdleCallback" in window) requestIdleCallback(warm)
      else setTimeout(warm, 500)
    })
    .catch(() => {})
  return loading
}

/** The kind of pointer that last went down ("mouse", "touch", "pen"); set by WaveEffects. */
export const pointer = { type: "mouse" }

/**
 * Whether a click came from a finger or pen. With a mouse the wave is a hover
 * effect; on touch nothing hovers, so the tap plays it instead.
 */
export const isTap = (e: { detail: number }) =>
  e.detail > 0 && pointer.type !== "mouse"

/** Ends any wave on, inside or around `el`, so a plain DOM change isn't covered by a stale snapshot. */
export function stopWaves(el: Element | null) {
  if (!el) return
  for (const [target, t] of active)
    if (target.contains(el) || el.contains(target)) t.skip()
}

/**
 * Ends every wave that is playing. A wave shows a snapshot of its element
 * where the element was; once the page has changed, that snapshot would sit
 * on top of whatever the new page has there.
 */
export function endAllWaves() {
  // A wave that is carrying a change stays: the docs' tabs go to their page
  // inside one, and it is that wave's job to show the new page.
  for (const [el, t] of [...active]) if (!changing.has(el)) t.skip()
}

/**
 * Takes the picture a wave of `target` will start from, ahead of the wave
 * (a work row does it as the pointer goes down, so the page's picture is
 * ready, or nearly, by the time the click arrives: taken at the click, it
 * held the page still for a tenth of a second or more before anything
 * moved; Leo, 2026-11-29). A wave on or inside the target ends first: it
 * hides its element, and the picture would show the hole. The library
 * throws the picture away if the page changes before it is used.
 */
export function prepare(target: Element | null) {
  const w = lib
  if (!target || !w || !wavesOn() || active.has(target)) return
  const overlapping = [...active].filter(
    ([el]) => el.contains(target) || target.contains(el)
  )
  for (const [, t] of overlapping) t.skip()
  void Promise.allSettled(overlapping.map(([, t]) => t.finished)).then(() =>
    // A frame on, so the ended waves have handed their elements back.
    requestAnimationFrame(() => {
      if (wavesOn() && !active.has(target)) void w.prepareWave(target)
    })
  )
}

/**
 * Runs `fn` once no wave is carrying `el` (at once if none is), and returns
 * a way to call it off. For work that would compete with a wave for the
 * frame: a page arriving in one starts its videos after it. A page waiting
 * for the first visit's wave (`arrive`) counts as carried from the start.
 */
export function afterWave(el: Element, fn: () => void) {
  const html = document.documentElement
  if (!html.hasAttribute(ARRIVAL)) return afterPlaying(el, fn)
  let stop = () => watcher.disconnect()
  const watcher = new MutationObserver(() => {
    if (html.hasAttribute(ARRIVAL)) return
    watcher.disconnect()
    stop = afterPlaying(el, fn)
  })
  watcher.observe(html, { attributes: true, attributeFilter: [ARRIVAL] })
  return () => stop()
}

function afterPlaying(el: Element, fn: () => void) {
  const waving = el.closest("[data-waving]")
  if (!waving) {
    fn()
    return () => {}
  }
  const watcher = new MutationObserver(() => {
    if (waving.hasAttribute("data-waving")) return
    watcher.disconnect()
    fn()
  })
  watcher.observe(waving, {
    attributes: true,
    attributeFilter: ["data-waving"],
  })
  return () => watcher.disconnect()
}

/*
 * The first visit's wave (Leo, 2026-11-30: "can loading on to the site the
 * 1st time have the wave effect too, like when transitioning between work
 * routes"; once per visit at first, his pick over every load; since 2026-12-07 on
 * every load, a refresh and a hard refresh included: "lets have the wave
 * effect on every refresh and hard refresh", so the tab's session storage
 * no longer remembers a first one). A page loaded afresh arrives as a work
 * row's page does: the window starts as a skeleton of the page, and a wave
 * from its middle carries the page in.
 *
 * It takes three parts. A script in the head (`ARRIVE_SCRIPT`) decides,
 * before anything is painted, whether this is such a load, and if so marks
 * the document twice: any page loaded afresh, with waves on, and not the
 * admin. The class `arriving`
 * shows the page as a skeleton of itself (rules in src/styles.css: bars
 * for its text and blocks for its pictures and previews) until the wave's
 * change takes it away; the attribute `data-arrival` stays until
 * the wave is over, for whatever must be settled under it (`arriving`,
 * `afterWave`, the Back pill's rule in src/styles.css). And `arrive`, called
 * once the page is running, plays the wave.
 *
 * The attribute's value is when the visitor could first see the page, in
 * milliseconds on the page's own clock, and that is where the wave's time
 * is counted from (Leo, 2026-12-07: "i just went to leo.dev in a new tab
 * and out wave effect didnt happen on initial load"). It used to be counted
 * from when the tab asked for the page, so the wait for the server, a
 * second or more on a new connection, came out of it: on the live site the
 * wave was ready 2.3 to 2.9 seconds after the page was asked for, against
 * a limit of 2.5. A page loaded out of sight (a tab opened in the
 * background, a browser loading its best guess before Return is pressed)
 * has no time yet: its value is empty until the page is shown, and the wave
 * waits for that, where it used to play to nobody.
 *
 * Nothing here may leave the page a skeleton: with no script the marks are
 * never set; with the script but no app (a bundle that failed) the same
 * script takes the class away three seconds after the page was first seen
 * (a timer, where a CSS animation on the hidden page did it until the
 * skeleton, whose rules are on every element); and `arrive` takes the
 * marks away whatever happens to the wave, on a timer of its own once it
 * has taken that one's place (`arriving-held`). A page that took too long to start running
 * is simply shown, since a wave then would arrive after the visitor has
 * waited for nothing.
 */
const ARRIVING = "arriving"
/** Set once the wave is on its way: the head script's own three seconds no longer apply. */
const HELD = "arriving-held"
const ARRIVAL = "data-arrival"
/** How long after the page was first seen a first wave is still worth playing, in milliseconds. */
const ARRIVE_BY = 2500
/** How long the wave has to show the page, once it is on its way, before the page is shown without it. */
const ARRIVE_GUARD = 4000
/** With the app never started, the head's script shows the page after this long. */
const ARRIVE_ANYWAY = 3000

export const ARRIVE_SCRIPT = `(function(){try{if(location.pathname.indexOf("/admin")===0)return;var w=localStorage.getItem("${WAVES_KEY}");if(w==="off"||(w!=="on"&&matchMedia("(prefers-reduced-motion: reduce)").matches))return;var d=document,e=d.documentElement,h=function(){return d.prerendering||d.visibilityState!=="visible"},n=function(){return String(Math.round(performance.now()))};var t=function(){setTimeout(function(){if(!e.classList.contains("${HELD}"))e.classList.remove("${ARRIVING}")},${ARRIVE_ANYWAY})};e.classList.add("${ARRIVING}");if(!h()){e.setAttribute("${ARRIVAL}",n());t();return}e.setAttribute("${ARRIVAL}","");var s=function(){if(h())return;d.removeEventListener("visibilitychange",s);d.removeEventListener("prerenderingchange",s);if(e.getAttribute("${ARRIVAL}")===""){e.setAttribute("${ARRIVAL}",n());t()}};d.addEventListener("visibilitychange",s);d.addEventListener("prerenderingchange",s)}catch(_){}})()`

let arrivalStarted = false

/** Whether the page is waiting for, or in, the first visit's wave. For effects only: the server never is. */
export const arriving = () => document.documentElement.hasAttribute(ARRIVAL)

/** Whether a page marked for the first visit's wave has not been seen yet (it was loaded out of sight). */
const unseen = () =>
  (document as Document & { prerendering?: boolean }).prerendering === true ||
  document.visibilityState !== "visible"

/** Plays the first visit's wave if this load was marked for one. */
export function arrive() {
  const html = document.documentElement
  // Once: in development React runs the effect that calls this twice, and a
  // second wave on the page would end the first.
  if (arrivalStarted || !html.hasAttribute(ARRIVAL)) return
  arrivalStarted = true
  let guard = 0
  // (Once the page is showing there is nothing left to guard: the timer
  // must not end the arrival while the wave is still playing over it.)
  const show = () => {
    window.clearTimeout(guard)
    html.classList.remove(ARRIVING)
  }
  const over = () => {
    show()
    html.classList.remove(HELD)
    html.removeAttribute(ARRIVAL)
  }
  const app = document.getElementById("app")
  if (!app || !wavesOn()) return over()
  const play = () => {
    // Counted from when the page was first seen, not from when it was asked
    // for: the wait for the server is not a wait on this page.
    const seen = Number(html.getAttribute(ARRIVAL)) || 0
    const late = () => performance.now() - seen > ARRIVE_BY
    if (late()) return over()
    // The page is shown in its own fonts: the wave waits for them (for as
    // long as a wave is still worth playing), so the first thing a visitor
    // sees is not text in a stand-in font that is then set again.
    const fonts = Promise.race([
      document.fonts.ready,
      new Promise((done) =>
        setTimeout(done, Math.max(0, seen + ARRIVE_BY - performance.now()))
      ),
    ])
    void Promise.all([loadWave(), fonts])
      .then(() => {
        if (late()) return
        // The wave is on its way, and its picture of the page takes a
        // moment more: the stylesheet's three seconds give way to a timer
        // here, so the page is not shown a moment before the wave covers
        // it again.
        html.classList.add(HELD)
        guard = window.setTimeout(over, ARRIVE_GUARD)
        // From a point, so nothing gathers on it first (as the light switch's).
        return wave(app, show, {
          source: { x: innerWidth / 2, y: innerHeight / 3 },
          gatherGlow: 0,
          gatherDots: 0,
        })
      })
      .finally(over)
  }
  if (html.getAttribute(ARRIVAL) !== "") return play()
  // Loaded out of sight: the wave waits until the page is shown, with the
  // library fetched meanwhile. (The head's script writes the time; this
  // writes it too, in case it runs first.)
  void loadWave()
  const shown = () => {
    if (unseen()) return
    document.removeEventListener("visibilitychange", shown)
    document.removeEventListener("prerenderingchange", shown)
    if (html.getAttribute(ARRIVAL) === "")
      html.setAttribute(ARRIVAL, String(Math.round(performance.now())))
    play()
  }
  document.addEventListener("visibilitychange", shown)
  document.addEventListener("prerenderingchange", shown)
  shown()
}

/**
 * Whether the page on screen is arriving in a wave over the whole page (a
 * work row's click). The wave pictures the new page a frame after it is
 * there and shows that picture until it ends, so whatever a page changes
 * about itself just after it mounts (a pill sliding in, a picture fading
 * in) must already be done on such a page: the wave is the arrival.
 */
export const inPageWave = () =>
  typeof document !== "undefined" &&
  Boolean(document.getElementById("app")?.hasAttribute("data-waving"))

/** Ends the wave playing on exactly this element, if any. */
export const endWave = (el: Element) => active.get(el)?.skip()

/** Whether a wave is playing on this element right now. */
export const isWaving = (el: Element) => active.has(el)

/**
 * `wave`'s options: the library's, and `canvas`, which is handed the canvas
 * the wave is drawn on as soon as it is on the page, for a caller that
 * shows only part of it (Show more clips it to what the sections gliding
 * out of its way have uncovered). The canvases are reused, so whatever a
 * caller sets on one it takes off again when its wave is over.
 */
export type WaveOptions = DistortionWaveOptions & {
  canvas?: (canvas: HTMLCanvasElement) => void
  /**
   * Called once the wave has both its pictures, the second taken of the
   * target as `update` left it. From then on the wave shows only pictures,
   * so the target's own layout is free to change under it (Show less puts
   * the page as it will be left, and moves the wave's canvas by as much).
   */
  pictured?: () => void
  /**
   * How far above and below the window the wave's picture may go, in px
   * (the patch's `reach`). The picture is of the part of the target that is
   * in the window, and a target that runs past the window is the real page
   * there: scrolled into view while the wave plays, the picture ends at a
   * hard edge with the page under it. With a reach the picture takes in
   * that much more of the target, for a target short enough to picture
   * whole (a home page section; not a page).
   */
  reach?: number
}

/**
 * Plays the distortion wave over `target` while `update` changes the DOM (wrap
 * React state changes in `flushSync`; an update that returns a promise is
 * waited for). `update` always runs, wave or not.
 * Resolves when the wave is over (at once if there was none).
 *
 * The page can be scrolled while a wave plays. The wave shows a picture of
 * the part of its target that was in the window, and the picture lies in the
 * page and scrolls with it; the target is hidden only where the picture is,
 * so what scrolls into view is the real page (both from the local patch of
 * the library).
 *
 * A wave hides its target while it plays, so a wave on an element inside or
 * around the new target is ended first; otherwise the new capture would show
 * a hole where that element is. The exception is a wave carrying a change,
 * which is never ended by a hover inside it.
 *
 * With waves switched off (`wavesOn()`), the change is applied plainly.
 */
export function wave(
  target: Element | null,
  update?: () => void | Promise<void>,
  options?: WaveOptions
): Promise<void> {
  if (!wavesOn()) {
    void update?.()
    return Promise.resolve()
  }
  const w = lib
  if (!w || !target) {
    // Not loaded (yet): apply the change plainly, and make sure the next one waves.
    void loadWave()
    update?.()
    return Promise.resolve()
  }
  const start = () => {
    // Waves were switched off while this one waited for another to end.
    if (!wavesOn()) {
      void update?.()
      return Promise.resolve()
    }
    // No CSS transitions inside the target while its wave plays (see styles.css):
    // the "after" snapshot is taken a frame after the update, and anything still
    // easing toward its new color would be captured half-way, then snap.
    target.setAttribute("data-waving", "")
    const colors = sitePalette()
    const { canvas: onCanvas, pictured: onPictured, ...rest } = options ?? {}
    const t = w.distortionWave(target, update, {
      ...DEFAULTS,
      // Waves are on, so the visitor wants them, whatever the system says
      // about motion (they start off where it asks for less): the library
      // would otherwise play a quieter version for reduced motion.
      reducedMotion: false,
      ...(colors && { palette: colors }),
      ...(isBand(target)
        ? bandOptions(target)
        : fillsWindow(target) && WHOLE),
      ...rest,
    })
    // `ready` settles the moment the canvas is on the page, before that
    // frame is painted.
    if (onCanvas)
      void t.ready.then(() => {
        const made = (t as { r?: { canvas?: HTMLCanvasElement } }).r?.canvas
        if (made?.isConnected) onCanvas(made)
      })
    // (The library has no promise for this: its gate opens when the second
    // picture is in place, which is looked for each frame.)
    if (onPictured) {
      const state = t as { gateOpen?: boolean; _done?: boolean }
      const look = () => {
        if (state._done) return
        if (state.gateOpen) return onPictured()
        requestAnimationFrame(look)
      }
      requestAnimationFrame(look)
    }
    active.set(target, t)
    if (update) changing.add(target)
    return t.finished.finally(() => {
      if (active.get(target) !== t) return
      active.delete(target)
      changing.delete(target)
      target.removeAttribute("data-waving")
    })
  }
  // A wave that is carrying a change plays to the end: a plain hover or tap
  // wave on something inside it is dropped instead of cutting it short.
  if (!update)
    for (const el of changing)
      if (el !== target && el.contains(target)) return Promise.resolve()
  const overlapping = [...active].filter(
    ([el]) => el !== target && (el.contains(target) || target.contains(el))
  )
  if (overlapping.length === 0) return start()
  for (const [, t] of overlapping) t.skip()
  return Promise.allSettled(overlapping.map(([, t]) => t.finished)).then(start)
}
