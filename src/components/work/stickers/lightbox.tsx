import { Dialog } from "@base-ui/react/dialog"
import { useState } from "react"
import { TbChevronLeft, TbChevronRight, TbX } from "react-icons/tb"

/** A picture the lightbox can show: its file, its size, and what to say of it. */
export type Shot = {
  src: string
  width: number
  height: number
  alt: string
  /** Its name, in the small type under it. */
  label: string
  /** A line or two more, under its name. */
  text?: string
  /** The widest it is shown, in px: its own width, if less than 1280. */
  most?: number
}

/**
 * A picture, large: a light lightbox over the page (Leo, 2026-12-02: "i
 * should be able to click overview scroll items and see them big at 100
 * like a lite lightbox", then "clicking before shots in the figure should
 * open in lite lightbox too"). The picture at up to 1280px wide, or as
 * much of that as the window has, over its name; the arrows, on the page
 * or the keyboard, go to the picture before and after, round the set
 * (there are none for a set of one); Escape, the cross, or a press outside
 * closes it. It is the site's dialog (Base UI's), so the keyboard stays in
 * it and goes back to what opened it. Styled by `.stka-veil` and
 * `.stka-box` in src/sticker-tool.css.
 */
export function Lightbox({
  shots,
  at,
  go,
}: {
  shots: ReadonlyArray<Shot>
  /** The picture showing, by its place in `shots`, or none. */
  at: number | null
  go: (index: number | null) => void
}) {
  // (The last picture shown stays drawn while the box leaves.)
  const [kept, setKept] = useState(at)
  if (at !== null && at !== kept) setKept(at)
  const index = kept ?? 0
  const shot = shots.at(index)
  if (!shot) return null
  const several = shots.length > 1
  const step = (by: number) => go((index + by + shots.length) % shots.length)
  return (
    <Dialog.Root open={at !== null} onOpenChange={(open) => !open && go(null)}>
      <Dialog.Portal>
        <Dialog.Backdrop className="stka-veil" />
        <Dialog.Popup
          className="stka-box"
          style={
            {
              "--ratio": shot.width / shot.height,
              "--most": `${shot.most ?? Math.min(1280, shot.width)}px`,
            } as React.CSSProperties
          }
          onKeyDown={(e) => {
            if (!several) return
            if (e.key === "ArrowLeft") step(-1)
            if (e.key === "ArrowRight") step(1)
          }}
        >
          <img
            key={shot.src}
            src={shot.src}
            width={shot.width}
            height={shot.height}
            alt={shot.alt}
            draggable={false}
          />
          <div className="stka-box-foot">
            <div className="min-w-0">
              <Dialog.Title className="stka-box-name">
                {shot.label}
              </Dialog.Title>
              {shot.text && <p className="stka-box-text">{shot.text}</p>}
            </div>
            <div className="stka-box-keys">
              {several && (
                <>
                  <button
                    type="button"
                    aria-label="Previous"
                    onClick={() => step(-1)}
                  >
                    <TbChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next"
                    onClick={() => step(1)}
                  >
                    <TbChevronRight size={20} />
                  </button>
                </>
              )}
              <Dialog.Close aria-label="Close">
                <TbX size={20} />
              </Dialog.Close>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
