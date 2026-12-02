import SIZES from "@/components/work/image-sizes.json"

const sizes = SIZES as unknown as Record<string, [number, number] | undefined>

/**
 * An `<img>` of the two design systems' docs that has its picture's shape
 * before the picture has loaded, so nothing round it moves when it arrives.
 * The shape is looked up by `src` in image-sizes.json, the natural width
 * and height of every file under public/work/claude and
 * public/work/anthropic (a file missing from it is drawn as a plain
 * `<img>`; add its `[width, height]` there).
 *
 * Without it an illustration took no room until it had loaded: the Atoms
 * tab's Iconography figures were 352px shorter until then (755px on a
 * phone), and a logo was as wide as its alt text.
 *
 * Given a `width`, it adds the `height` that goes with it. Given neither, it
 * sets only the ratio, not the two attributes: a width attribute would size
 * a picture whose stylesheet sets its height alone (a logo in a row), and
 * stretch it. The ratio goes on as `--pic-ratio`, which a rule of no weight
 * in src/styles.css turns into `aspect-ratio`: set in the element's own
 * style it would beat a stylesheet that gives the picture another shape (a
 * square crop of a wide photo).
 */
export function Pic({
  width,
  height,
  style,
  ...props
}: React.ComponentProps<"img">) {
  const size = typeof props.src === "string" ? sizes[props.src] : undefined
  if (!size || height !== undefined)
    return <img {...props} width={width} height={height} style={style} />
  const [w, h] = size
  if (typeof width === "number")
    return (
      <img
        {...props}
        width={width}
        height={Math.round((width * h) / w)}
        style={style}
      />
    )
  return (
    <img
      {...props}
      width={width}
      data-pic=""
      style={{ "--pic-ratio": `${w} / ${h}`, ...style } as React.CSSProperties}
    />
  )
}
