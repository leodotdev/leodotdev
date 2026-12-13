import { ACCENTS, CLAY, GRAYS } from "@/components/work/claude/pages/color"
import {
  ILLUSTRATION,
  PICTOGRAM,
} from "@/components/work/claude/pages/iconography"
import { BREAKPOINTS, RADII } from "@/components/work/claude/pages/layout"
import { FAMILIES } from "@/components/work/claude/pages/typography"
import { THEMES } from "@/components/work/claude/docs"
import { Specimen } from "@/components/work/claude/ui"
import { Pic } from "@/components/work/pic"
import { Board, pop } from "@/components/stage/reel"

// The Claude.com atoms on the Stage, as tiles of a bento box (Leo,
// 2026-12-09: "bento box this to: Color, Typography, Layout,
// Iconography"; the box itself, with the molecules' tiles in it too, is
// claude-basics.tsx). Since 2026-12-10 each tile is a show reel (reel.tsx):
// a few scenes, one at a time, of the docs' own lists (the pages' palette,
// themes, families, breakpoints, radii, and art). Nothing in them is
// pressed. Laid out by `.stg-bento` in src/stage.css.

const swatch = (value: string, i: number, edge = false) => ({
  ...pop(i),
  background: value,
  outline: edge ? "var(--cds-hair, 1px) solid var(--cds-border-3)" : undefined,
  outlineOffset: -1,
})

export function ColorTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Color</span>
      <div className="stg-bento-tile">
        <Board
          lay="column"
          gap={24}
          scenes={[
            {
              name: "Grays",
              view: (
                <div className="grid grid-cols-7 gap-1.5">
                  {GRAYS.map(([step, value], i) => (
                    <div
                      key={step}
                      title={value}
                      className="stg-pop h-7 w-7 rounded-[4px]"
                      style={swatch(value, i, i < 2)}
                    />
                  ))}
                </div>
              ),
            },
            {
              name: "Secondary",
              view: (
                <div className="flex flex-wrap justify-center gap-1.5">
                  {ACCENTS.map(([name, value], i) => (
                    <div
                      key={name}
                      title={`${name} ${value}`}
                      className="stg-pop h-7 w-7 rounded-[4px]"
                      style={swatch(value, i)}
                    />
                  ))}
                </div>
              ),
            },
            {
              name: "Clay & Switch",
              view: (
                <div className="flex justify-center gap-2">
                  {CLAY.map(([name, value], i) => (
                    <div
                      key={name}
                      title={`${name} ${value}`}
                      className="stg-pop h-7 w-7 rounded-[4px]"
                      style={swatch(value, i * 2)}
                    />
                  ))}
                </div>
              ),
            },
            {
              name: "Themes",
              view: (
                <div className="flex justify-center gap-2">
                  {THEMES.map(({ id, name }, i) => (
                    <div
                      key={id}
                      title={name}
                      data-theme={id}
                      className="cds stg-pop grid h-11 w-11 place-items-center rounded-[8px]"
                      style={{
                        ...pop(i * 2),
                        background: "var(--cds-bg)",
                        color: "var(--cds-fg)",
                        outline:
                          "var(--cds-hair, 1px) solid var(--cds-border-2)",
                        outlineOffset: -1,
                        fontFamily: "var(--cds-serif)",
                        fontSize: 18,
                      }}
                    >
                      Aa
                    </div>
                  ))}
                </div>
              ),
            },
          ]}
        />
      </div>
    </Specimen>
  )
}

// A family on its own: its letters and figures, and what it is for.
const SAMPLE = "Aa Bb Cc 123"

export function TypeTile({
  className,
  scale,
}: {
  className: string
  scale?: React.ReactNode
}) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Typography</span>
      <div className="stg-bento-tile">
        <Board
          lay="column"
          gap={28}
          scenes={[
            {
              name: "Families",
              view: (
                <div className="grid grid-cols-[repeat(3,auto)] items-center gap-x-12">
                  {FAMILIES.map((family, i) => (
                    <div
                      key={family.name}
                      className="stg-pop flex flex-col items-center gap-3 text-center"
                      style={pop(i * 3)}
                    >
                      {/* Set in the sans for all three, the sample adding
                          no height, so the three baselines line up. */}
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
              ),
            },
            {
              name: "Samples",
              view: (
                <div className="flex flex-col items-center gap-5 text-center">
                  {FAMILIES.map((family) => (
                    <div
                      key={family.name}
                      className="flex flex-col items-center gap-0.5"
                    >
                      <div
                        className="stg-pop whitespace-nowrap"
                        style={{
                          ...pop(0),
                          fontFamily: family.stack,
                          fontWeight: family.weight,
                          fontSize: 22,
                          lineHeight: "30px",
                        }}
                      >
                        {SAMPLE}
                      </div>
                      <div className="cds-caption stg-pop" style={pop(4)}>
                        {family.note}
                      </div>
                    </div>
                  ))}
                </div>
              ),
            },
            ...(scale ? [{ name: "Scale", view: scale }] : []),
          ]}
        />
      </div>
    </Specimen>
  )
}

// The even radii, small to large.
const CORNERS = RADII.filter((_, i) => i % 2)

/** Every breakpoint's frame at once, widest last, each with its columns. */
function Frames() {
  return (
    <div className="flex w-[240px] flex-col items-center gap-3">
      {BREAKPOINTS.map((b) => (
        <div
          key={b.name}
          title={`${b.name} · ${b.width} · ${b.columns} ${b.columns === 1 ? "column" : "columns"}`}
          style={{
            width: `${(b.width / 1920) * 100}%`,
            minWidth: 40,
            height: 14,
            display: "grid",
            gridTemplateColumns: `repeat(${b.columns}, minmax(0, 1fr))`,
            columnGap: `${(b.gutter / (b.width - 2 * b.margin)) * 100}%`,
            paddingInline: `${(b.margin / b.width) * 100}%`,
            background: "var(--cds-bg-2)",
            borderRadius: 3,
            outline: "var(--cds-hair, 1px) solid var(--cds-border-3)",
          }}
        >
          {Array.from({ length: b.columns }, (_, i) => (
            <div key={i} style={{ background: "var(--cds-border-2)" }} />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Every other radius at once, each a box with its size under it. */
function Corners() {
  return (
    <div className="flex items-end justify-center gap-2">
      {CORNERS.map((px) => (
        <div key={px} className="flex flex-col items-center gap-2">
          <div
            className="h-10 w-10"
            style={{
              borderRadius: Math.min(px, 20),
              background: "var(--cds-bg-3)",
              border: "var(--cds-hair, 1px) solid var(--cds-border-2)",
            }}
          />
          <div className="cds-caption">{px}</div>
        </div>
      ))}
    </div>
  )
}

export function LayoutTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Layout</span>
      <div className="stg-bento-tile">
        <Board
          lay="row"
          gap={40}
          scenes={[
            { name: "Breakpoints", view: <Frames /> },
            { name: "Radii", view: <Corners /> },
          ]}
        />
      </div>
    </Specimen>
  )
}

export function ArtTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Iconography</span>
      <div className="stg-bento-tile">
        <Board
          lay="column"
          gap={12}
          scenes={[
            {
              name: "Illustration",
              view: (
                <div className="flex items-end justify-center gap-6">
                  {[72, 44].map((width, i) => (
                    <Pic
                      key={width}
                      className="cds-art stg-pop"
                      style={pop(i * 4)}
                      src={ILLUSTRATION}
                      alt=""
                      width={width}
                    />
                  ))}
                </div>
              ),
            },
            {
              name: "Pictogram",
              view: (
                <div className="flex items-end justify-center gap-6">
                  {[48, 34, 24].map((width, i) => (
                    <Pic
                      key={width}
                      className="cds-art stg-pop"
                      style={pop(i * 4)}
                      src={PICTOGRAM}
                      alt=""
                      width={width}
                    />
                  ))}
                </div>
              ),
            },
          ]}
        />
      </div>
    </Specimen>
  )
}
