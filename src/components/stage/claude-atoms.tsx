import { ACCENTS, CLAY, GRAYS } from "@/components/work/claude/pages/color"
import {
  ILLUSTRATION,
  PICTOGRAM,
} from "@/components/work/claude/pages/iconography"
import { BREAKPOINTS, RADII } from "@/components/work/claude/pages/layout"
import { FAMILIES } from "@/components/work/claude/pages/typography"
import { Specimen } from "@/components/work/claude/ui"
import { Pic } from "@/components/work/pic"

// The Claude.com atoms on the Stage, all four at once as a bento box (Leo,
// 2026-12-09: "bento box this to: Color, Typography, Layout,
// Iconography"): a tile each, drawn from the docs' own lists (the pages'
// palette, families, breakpoints, radii, and art), a little of each and not
// the docs' full figures. Nothing in them is pressed, so no demo cursor.
// Laid out by `.stg-bento` in src/stage.css.

const dim = { color: "var(--cds-fg-3)" }

function Name({ children }: { children: string }) {
  return (
    <div className="cds-caption" style={dim}>
      {children}
    </div>
  )
}

export function AtomsBento() {
  return (
    <div className="stg-zoom">
      <div className="stg-bento">
        <Specimen className="stg-bento-a">
          <div className="stg-bento-tile flex-col !items-stretch gap-3">
            <Name>Color</Name>
            <div className="grid flex-1 grid-cols-[repeat(21,minmax(0,1fr))] gap-1">
              {GRAYS.map(([step, value], i) => (
                <div
                  key={step}
                  title={value}
                  className="min-h-16 rounded-[2px]"
                  style={{
                    background: value,
                    outline:
                      i < 2 ? "1px solid var(--cds-border-3)" : undefined,
                    outlineOffset: -1,
                  }}
                />
              ))}
            </div>
            <div className="grid grid-cols-[repeat(11,minmax(0,1fr))] gap-1">
              {[...ACCENTS, ...CLAY].map(([name, value]) => (
                <div
                  key={name}
                  title={`${name} ${value}`}
                  className="aspect-square rounded-[2px]"
                  style={{ background: value }}
                />
              ))}
            </div>
          </div>
        </Specimen>

        <Specimen className="stg-bento-b">
          <div className="stg-bento-tile flex-col !items-stretch gap-3">
            <Name>Typography</Name>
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
            <div className="cds-headline-5">
              Meet Claude, your thinking partner
            </div>
          </div>
        </Specimen>

        <Specimen className="stg-bento-c">
          <div className="stg-bento-tile flex-col !items-stretch gap-3">
            <Name>Layout</Name>
            <div className="flex flex-1 flex-col items-center justify-center gap-2">
              {BREAKPOINTS.map((b) => (
                // The frame, as a share of the 1920px desktop frame.
                <div
                  key={b.name}
                  title={b.name}
                  style={{
                    width: `${(b.width / 1920) * 100}%`,
                    minWidth: 48,
                    height: 36,
                    display: "grid",
                    gridTemplateColumns: `repeat(${b.columns}, minmax(0, 1fr))`,
                    columnGap: `${(b.gutter / (b.width - 2 * b.margin)) * 100}%`,
                    paddingInline: `${(b.margin / b.width) * 100}%`,
                    background: "var(--cds-bg-2)",
                    borderRadius: "var(--cds-radius-tinier)",
                    outline: "1px solid var(--cds-border-3)",
                  }}
                >
                  {Array.from({ length: b.columns }, (_, i) => (
                    <div
                      key={i}
                      style={{ background: "var(--cds-border-2)" }}
                    />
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
                    border: "1px solid var(--cds-border-2)",
                  }}
                />
              ))}
            </div>
          </div>
        </Specimen>

        <Specimen className="stg-bento-d">
          <div className="stg-bento-tile flex-col !items-stretch gap-3">
            <Name>Iconography</Name>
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
      </div>
    </div>
  )
}
