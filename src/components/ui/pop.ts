// The pill that pops up at the bottom center of the window: a toast and the
// back-to-top button are the same thing in two uses (Leo, 2026-12-01:
// "essentially the same component"). These are its place and its shape;
// its motion is `.pop` in src/styles.css. A use adds its own colors (a
// toast is the page's colors inverted, the button the site's raised pill).

/** Where it sits: across the window's bottom, its pill in the middle. */
export const POP_PLACE =
  "pointer-events-none fixed inset-x-0 bottom-[max(24px,env(safe-area-inset-bottom))] flex justify-center"

/** The pill itself: 38px tall, round, its words semibold on one line. */
export const POP_PILL =
  "pop pointer-events-auto flex h-[38px] items-center rounded-full px-4 text-base font-semibold whitespace-nowrap [corner-shape:round]"
