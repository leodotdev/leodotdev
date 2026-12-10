import { ACCENTS, CLAY, GRAYS } from "@/components/work/claude/pages/color"
import {
  ILLUSTRATION,
  PICTOGRAM,
} from "@/components/work/claude/pages/iconography"
import { BREAKPOINTS, RADII } from "@/components/work/claude/pages/layout"
import { FAMILIES } from "@/components/work/claude/pages/typography"
import { Specimen } from "@/components/work/claude/ui"
import { Pic } from "@/components/work/pic"

// The Claude.com atoms on the Stage, as tiles of a bento box (Leo,
// 2026-12-09: "bento box this to: Color, Typography, Layout,
// Iconography"; the box itself, with the molecules' tiles in it too, is
// claude-basics.tsx): a tile each, drawn from the docs' own lists (the pages'
// palette, families, breakpoints, radii, and art), a little of each and not
// the docs' full figures. Nothing in them is pressed, so no demo cursor.
// Laid out by `.stg-bento` in src/stage.css.

export function ColorTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Color</span>
      {/* Three centered rows of swatches at their own sizes, nothing
          stretched to fill the tile: the grays, the secondary colors,
          then the clays and Switch on a line of their own (Leo,
          2026-12-09: "too much stretching and clays and switch should be
          centered on next line, more like the figma"). */}
      <div className="stg-bento-tile flex-col gap-2">
        <div className="flex w-full justify-center gap-[3px]">
          {GRAYS.map(([step, value], i) => (
            <div
              key={step}
              title={value}
              className="h-12 max-w-[16px] min-w-0 flex-1 rounded-[2px]"
              style={{
                background: value,
                outline:
                  i < 2
                    ? "var(--cds-hair, 1px) solid var(--cds-border-3)"
                    : undefined,
                outlineOffset: -1,
              }}
            />
          ))}
        </div>
        {[ACCENTS, CLAY].map((row, i) => (
          <div key={i} className="flex justify-center gap-1">
            {row.map(([name, value]) => (
              <div
                key={name}
                title={`${name} ${value}`}
                className="h-8 w-8 rounded-[2px]"
                style={{ background: value }}
              />
            ))}
          </div>
        ))}
      </div>
    </Specimen>
  )
}

export function TypeTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Typography</span>
      <div className="stg-bento-tile flex-col !items-stretch gap-3">
        <div className="grid flex-1 grid-cols-3 items-center">
          {FAMILIES.map((family) => (
            <div
              key={family.name}
              className="flex flex-col items-center gap-3 text-center"
            >
              {/* Set in the sans for all three, the sample adding no
                  height, so the three baselines line up. */}
              <div
                style={{
                  fontFamily: "var(--cds-sans)",
                  // (Smaller where the tiles are stacked on a phone.)
                  fontSize: "var(--stg-aa, 56px)",
                  lineHeight: "var(--stg-aa, 56px)",
                }}
              >
                <span
                  style={{
                    fontFamily: family.stack,
                    fontWeight: family.weight,
                    lineHeight: 0,
                  }}
                >
                  Aa
                </span>
              </div>
              <div className="cds-caption">
                {family.name.replace("Anthropic ", "")}
              </div>
            </div>
          ))}
        </div>
        <div className="cds-headline-5">Meet Claude, your thinking partner</div>
      </div>
    </Specimen>
  )
}

export function LayoutTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Layout</span>
      <div className="stg-bento-tile flex-col !items-stretch gap-3">
        <div className="flex flex-1 flex-col items-center justify-center gap-2">
          {BREAKPOINTS.map((b) => (
            // The frame, as a share of the 1920px desktop frame.
            <div
              key={b.name}
              title={b.name}
              style={{
                width: `${(b.width / 1920) * 100}%`,
                minWidth: 48,
                height: "var(--stg-bp, 24px)",
                display: "grid",
                gridTemplateColumns: `repeat(${b.columns}, minmax(0, 1fr))`,
                columnGap: `${(b.gutter / (b.width - 2 * b.margin)) * 100}%`,
                paddingInline: `${(b.margin / b.width) * 100}%`,
                background: "var(--cds-bg-2)",
                borderRadius: "var(--cds-radius-tinier)",
                outline: "var(--cds-hair, 1px) solid var(--cds-border-3)",
              }}
            >
              {Array.from({ length: b.columns }, (_, i) => (
                <div key={i} style={{ background: "var(--cds-border-2)" }} />
              ))}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-5 gap-2">
          {RADII.filter((_, i) => i % 2).map((px) => (
            <div
              key={px}
              title={`${px}px`}
              className="aspect-[2/1]"
              style={{
                borderRadius: Math.min(px, 28),
                background: "var(--cds-bg-3)",
                border: "var(--cds-hair, 1px) solid var(--cds-border-2)",
              }}
            />
          ))}
        </div>
      </div>
    </Specimen>
  )
}

export function ArtTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Iconography</span>
      <div className="stg-bento-tile flex-col !items-stretch gap-3">
        <div className="stg-bento-art flex flex-1 flex-wrap items-end justify-center gap-x-10 gap-y-6">
          {[200, 110].map((width) => (
            <Pic
              key={width}
              className="cds-art"
              src={ILLUSTRATION}
              alt=""
              width={width}
            />
          ))}
          {[96, 64, 48].map((width) => (
            <Pic
              key={width}
              className="cds-art"
              src={PICTOGRAM}
              alt=""
              width={width}
            />
          ))}
        </div>
      </div>
    </Specimen>
  )
}
