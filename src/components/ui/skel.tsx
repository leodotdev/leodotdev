import { cn } from "@/lib/utils"

/**
 * The pieces of a loading skeleton (Leo, 2026-12-01: "they should be
 * subtle/gentle and accurate"). A skeleton is the page it stands in for
 * with its content left out: the same boxes, paddings, and line heights,
 * so nothing moves when the content arrives, and whatever the page has that
 * does not wait on its data (the header, a section's name, its buttons) is
 * drawn for real. What is waited for is a quiet bar (`.skel` in
 * src/styles.css): a faint tint of the text color that breathes slowly, all
 * the bars together, and stays still under reduced motion.
 */

/** A block that is waited for: a picture, a mark, a card. Size it with classes. */
export function Skel({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skel", className)} />
}

/**
 * A line of text that is waited for: a bar in the middle of a box as tall
 * as the line it stands for (21px for the site's 14px text, 17px for its
 * 12px text), so a row of lines is exactly as tall as the row of words.
 * `width` is the words' likely width; the bar never runs past its column.
 */
export function SkelLine({
  width,
  small,
  className,
}: {
  width: number | string
  /** A line of the 12px text. */
  small?: boolean
  className?: string
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex max-w-full items-center",
        small ? "h-[17px]" : "h-[21px]",
        className
      )}
      style={{ width }}
    >
      <div className={cn("skel w-full", small ? "h-2" : "h-2.5")} />
    </div>
  )
}
