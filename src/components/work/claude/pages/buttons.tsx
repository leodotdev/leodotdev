import { TbPaperclip } from "react-icons/tb"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { Button, VARIANTS } from "@/components/work/claude/specimens"
import {
  Cell,
  Figure,
  Section,
  Specimen,
  usePreviewTheme,
} from "@/components/work/claude/ui"
import { cn } from "@/lib/utils"
import type { DemoStep } from "@/components/work/claude/demo-cursor"

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const COLUMNS = ["", "Small", "Medium", "Large", "Leading icon", "Icon only"]

const variant = (name: string) => `.cds-btn[data-variant="${name}"]`

// What the demo cursor tries. On the grid it goes down the variants and
// across the columns at once, pressing one button of each kind, and tells
// the button's story as it goes: each note is the file's own, from the
// designers' notes beside the Button on its Molecules page and from the
// component's properties.
const DEMO: Array<DemoStep> = [
  {
    on: variant("primary"),
    nth: 0,
    click: true,
    note: {
      kind: "concept",
      title: "Component",
      text: "I applied auto layout throughout, the buttons included, so the system is easier to update and maintain.",
    },
  },
  {
    on: variant("secondary"),
    nth: 1,
    click: true,
  },
  {
    on: variant("tertiary"),
    nth: 2,
    click: true,
    note: {
      kind: "concept",
      title: "Label sizes",
      text: "The label sizes come from the type ramp, which I fine-tuned and documented with the team.",
    },
  },
  {
    on: variant("clay"),
    nth: 3,
    click: true,
  },
  {
    on: variant("clay"),
    nth: 4,
    rest: 700,
  },
  // Then the states, where the cursor only goes to a column and waits, so
  // every button shows as drawn.
  {
    on: ".cds-btn-states > :nth-child(1)",
    at: [0.5, 0.5],
    idle: true,
    note: {
      kind: "direction",
      title: "At rest",
      text: "The same button on every theme. Where a color looked off on one, I moved it up or down its scale and updated the system.",
    },
  },
  {
    on: ".cds-btn-states > :nth-child(3)",
    at: [0.5, 0.5],
    idle: true,
  },
]

const LINKS_DEMO: Array<DemoStep> = [
  { on: ".cds-link", rest: 1000 },
  { on: "a.cds-meta-link", rest: 1000 },
  { on: ".cds-card-link", rest: 1400 },
]

/** The same four buttons on each of the system's themes, as a band across
    the foot of the figure, a tile to a theme. */
function Themes() {
  const { scope, themes } = usePreviewTheme()
  return (
    <div
      className="grid grid-cols-5 border-t"
      style={{ borderColor: "var(--cds-border)" }}
    >
      {themes.map(({ id, name }) => (
        <div
          key={id}
          data-theme={id}
          className={cn(scope, "flex min-w-0 flex-col items-center gap-4 p-6")}
        >
          <span
            className={cn(`${scope}-micro`, "self-start")}
            style={{ color: "var(--cds-fg-3)" }}
          >
            {name}
          </span>
          {VARIANTS.map((v) => (
            <Button key={v} variant={v} size="small" />
          ))}
        </div>
      ))}
    </div>
  )
}

export function ButtonsDoc() {
  return (
    <>
      {/* One figure (Leo, 2026-12-08: "this should all be 1 figure"; the
          sizes, the states, and the themes were a figure each, under two
          names): the grid, then the states beside the same button on each
          theme, with a rule between. */}
      <Section
        title="Buttons"
        caption="One button, 48 variants. We wanted a button at rest to hold “a calm, consistent tone.” Labels run thinner on dark backgrounds."
      >
        <Specimen figure className="max-lg:overflow-x-auto">
          <DemoCursor steps={DEMO} className="flex w-max min-w-full flex-col">
            <div className="grid grid-cols-[repeat(6,auto)] items-center justify-center gap-x-4 gap-y-5 p-8">
              {COLUMNS.map((column) => (
                <div
                  key={column}
                  className="cds-caption"
                  style={{ color: "var(--cds-fg-3)" }}
                >
                  {column}
                </div>
              ))}
              {VARIANTS.map((name) => [
                <div key={name} className="cds-caption">
                  {cap(name)}
                </div>,
                <Button key="s" variant={name} size="small" />,
                <Button key="m" variant={name} />,
                <Button key="l" variant={name} size="large" />,
                <Button key="lead" variant={name} icon="leading" />,
                <Button key="only" variant={name} icon="only" />,
              ])}
            </div>
            <div
              className="cds-btn-states grid grid-cols-[repeat(3,auto)] justify-center gap-x-16 border-t p-8"
              style={{ borderColor: "var(--cds-border)" }}
            >
              {(
                [
                  ["At rest", undefined],
                  [":hover", "hover"],
                  [":focus-visible", "focus"],
                ] as const
              ).map(([label, state]) => (
                <Cell
                  key={label}
                  label={label}
                  className="flex-col !items-start gap-4"
                >
                  {VARIANTS.map((name) => (
                    <Button key={name} variant={name} state={state} icon="none">
                      {cap(name)}
                    </Button>
                  ))}
                </Cell>
              ))}
            </div>
            <Themes />
          </DemoCursor>
        </Specimen>
      </Section>

      <Section title="Links">
        <Figure>
          <Specimen>
            <DemoCursor
              steps={LINKS_DEMO}
              className="grid items-center justify-center gap-x-16 gap-y-8 p-6 md:grid-cols-[auto_auto] md:p-8"
            >
              <div className="flex flex-col gap-8">
                <p
                  className="cds-body-3 max-w-[26ch]"
                  style={{ color: "var(--cds-fg-3)" }}
                >
                  This is a string of words with a{" "}
                  <a
                    className="cds-link"
                    href="#links"
                    data-wave-hover="off"
                    data-wave-manual
                    onClick={(e) => e.preventDefault()}
                  >
                    link embedded
                  </a>{" "}
                  within it.
                </p>
                <a
                  className="cds-meta-link self-start"
                  href="#links"
                  data-wave-hover="off"
                  data-wave-manual
                  onClick={(e) => e.preventDefault()}
                >
                  <TbPaperclip aria-hidden />
                  Developer doc
                </a>
              </div>
              <a
                className="cds-card-link"
                href="#links"
                data-wave-hover="off"
                data-wave-manual
                onClick={(e) => e.preventDefault()}
              >
                Claude Code documentation
                <span className="cds-meta-link">
                  <TbPaperclip aria-hidden />
                  Developer doc
                </span>
              </a>
            </DemoCursor>
          </Specimen>
        </Figure>
      </Section>
    </>
  )
}
