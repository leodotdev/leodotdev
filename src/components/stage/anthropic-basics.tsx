import {
  Button,
  Checkbox,
  PlayButton,
  Radio,
  Select,
  Slider,
  TextInput,
} from "@/components/work/anthropic/specimens"
import { PoweredByClaude } from "@/components/work/anthropic/pages/atoms/marks"
import {
  GRAYS,
  SECONDARY,
} from "@/components/work/anthropic/pages/foundations/color"
import { RADII } from "@/components/work/anthropic/pages/foundations/effects"
import { FAMILIES } from "@/components/work/anthropic/pages/foundations/typography"
import {
  ButtonGroup,
  Pagination,
  Tabs,
} from "@/components/work/anthropic/pages/molecules/controls"
import {
  Menu,
  TopicDate,
} from "@/components/work/anthropic/pages/molecules/menu"
import {
  AnalysisMetadata,
  SECTIONS,
} from "@/components/work/anthropic/pages/molecules/article"
import { AudioPlayer } from "@/components/work/anthropic/pages/molecules/audio"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import { Specimen } from "@/components/work/claude/ui"
import { THEMES } from "@/components/work/anthropic/docs"
import { Matrix, Reel, States, pop, useReel } from "@/components/stage/reel"

// The Anthropic.com atoms and molecules on the Stage as one bento box of
// eight tiles, on Claude.com's plan (./claude-basics.tsx; Leo, 2026-12-09:
// "do this entire redesign for the anthropic project also"): color,
// typography, and layout; the buttons and the form controls, with the menu
// beside them down two rows; tabs and pagination, and the system's marks.
// The tiles are drawn from the docs' own lists and components
// (src/components/work/anthropic), a little of each and not the docs' full
// figures. One demo cursor tries the molecules in turn; the atoms have
// nothing to press. Laid out by `.stg-bento` and `.stg-basics` in
// src/stage.css.

const VARIANTS = ["primary", "secondary", "tertiary"] as const

// A tile is a show reel (reel.tsx), so the cursor presses whatever its
// scene is showing: a step whose thing is not on screen is passed over.
const STEPS: Array<DemoStep> = [
  { on: ".stg-m-buttons .ads-btn", nth: 0, click: true },
  { on: ".stg-m-buttons .ads-btn", nth: 1, click: true },
  { on: ".stg-m-buttons .ads-btn", nth: 2, click: true, rest: 600 },
  { on: ".stg-m-forms .ads-input", nth: 0, type: "Input value" },
  // (Each control is pressed twice, so it comes back to how it started.)
  { on: ".stg-m-forms .ads-checkbox input", nth: 0, click: true },
  { on: ".stg-m-forms .ads-checkbox input", nth: 0, click: true, rest: 300 },
  { on: ".stg-m-forms .ads-radio", nth: 1, click: true },
  { on: ".stg-m-forms .ads-radio", nth: 0, click: true },
  { on: ".stg-m-forms [role='slider']", nth: 0, drag: 30 },
  { on: ".stg-m-forms [role='slider']", nth: 0, drag: 60, rest: 500 },
  { on: ".stg-m-menu .ads-menu-item", nth: 1 },
  { on: ".stg-m-menu .ads-menu-item", nth: 3 },
  { on: ".stg-m-menu .ads-menu-item", nth: 4, rest: 700 },
  { on: ".stg-m-tabs .ads-tab", nth: 1, click: true, rest: 700 },
  { on: ".stg-m-tabs .ads-tab", nth: 2, click: true, rest: 700 },
  { on: ".stg-m-tabs .ads-tab", nth: 0, click: true, rest: 500 },
  { on: ".stg-m-tabs .ads-pagination .ads-btn", nth: 1, click: true },
  { on: ".stg-m-tabs .ads-pagination .ads-btn", nth: 1, click: true },
  {
    on: ".stg-m-tabs .ads-pagination .ads-btn",
    nth: 0,
    click: true,
    rest: 300,
  },
  {
    on: ".stg-m-tabs .ads-pagination .ads-btn",
    nth: 0,
    click: true,
    rest: 700,
  },
  // The four added on 2026-12-11: the audio player played, scrubbed, and
  // paused again, and a post's menu opened and shut.
  { on: ".stg-x-audio .ads-audio-play", nth: 0, click: true, rest: 900 },
  { on: ".stg-x-audio .ads-audio-bar", nth: 0, click: true, at: [0.6, 0.5] },
  { on: ".stg-x-audio .ads-audio-play", nth: 0, click: true, rest: 500 },
  { on: ".stg-x-meta .ads-meta-link", nth: 0, rest: 600 },
  { on: ".stg-x-topic .ads-topic-date button", nth: 0, click: true, rest: 900 },
  { on: ".stg-x-topic .ads-topic-date button", nth: 0, click: true, rest: 400 },
]

export function AnthropicBasics() {
  return (
    <div className="stg-zoom">
      <DemoCursor steps={STEPS} className="stg-bento stg-basics">
        <ColorTile className="stg-span-5 stg-a-color" />
        <TypeTile className="stg-span-4 stg-a-type" />
        <LayoutTile className="stg-span-3 stg-a-layout" />
        <ButtonsTile className="stg-span-5 stg-m-buttons" />
        <FormsTile className="stg-span-4 stg-m-forms" />
        <MenuTile className="stg-span-3 stg-rows-2 stg-m-menu" />
        <TabsTile className="stg-span-5 stg-m-tabs" />
        <MarksTile className="stg-span-4 stg-a-art" />
        <ScaleTile className="stg-x-scale" />
        <AudioTile className="stg-x-audio" />
        <MetaTile className="stg-x-meta" />
        <TopicTile className="stg-x-topic" />
      </DemoCursor>
    </div>
  )
}

const swatch = (value: string, i: number, edge = false) => ({
  ...pop(i),
  background: value,
  outline: edge ? "1px solid var(--ads-border-2)" : undefined,
  outlineOffset: -1,
})

function ColorTile({ className }: { className: string }) {
  // The sixteen secondary colors, each darker one over its lighter partner.
  const deep = SECONDARY.filter((_, i) => i % 2 === 0)
  const pale = SECONDARY.filter((_, i) => i % 2 === 1)
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Color</span>
      <div className="stg-bento-tile">
        <Reel
          scenes={[
            {
              name: "Grays",
              view: (
                <div className="flex w-full justify-center gap-[3px]">
                  {GRAYS.map(([step, value], i) => (
                    <div
                      key={step}
                      title={value}
                      className="stg-pop h-12 max-w-4 flex-1 rounded-[3px]"
                      style={swatch(value, i, i < 2)}
                    />
                  ))}
                </div>
              ),
            },
            {
              name: "Secondary",
              view: (
                <div className="flex flex-col gap-1.5">
                  {[deep, pale].map((row, r) => (
                    <div key={r} className="flex justify-center gap-1.5">
                      {row.map(([name, value], i) => (
                        <div
                          key={name}
                          title={`${name} ${value}`}
                          className="stg-pop h-7 w-7 rounded-[4px]"
                          style={swatch(value, i + r * 4)}
                        />
                      ))}
                    </div>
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
                      className="ads stg-pop grid h-14 w-11 place-items-center rounded-[8px]"
                      style={{
                        ...pop(i * 2),
                        background: "var(--ads-bg)",
                        color: "var(--ads-fg)",
                        outline: "1px solid var(--ads-border)",
                        outlineOffset: -1,
                        fontFamily: "var(--ads-serif)",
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

const OPTIONS = ["Research", "Company", "News"] as const

// A family on its own: its letters and figures.
const SAMPLE = "Aa Bb Cc 123"

function TypeTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Typography</span>
      <div className="stg-bento-tile">
        <Reel
          delay={700}
          scenes={[
            {
              name: "Families",
              view: (
                <div className="grid w-full grid-cols-3 items-center">
                  {FAMILIES.map(([name, stack, weight], i) => (
                    <div
                      key={name}
                      className="stg-pop flex flex-col items-center gap-3 text-center"
                      style={pop(i * 3)}
                    >
                      {/* Set in the sans for all three, the sample adding
                          no height, so the three baselines line up. */}
                      <div
                        style={{
                          fontFamily: "var(--ads-sans)",
                          fontSize: "var(--stg-aa, 56px)",
                          lineHeight: "var(--stg-aa, 56px)",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: stack,
                            fontWeight: weight,
                            lineHeight: 0,
                          }}
                        >
                          Aa
                        </span>
                      </div>
                      <div className="ads-caption-2">
                        {name.replace("Anthropic ", "")}
                      </div>
                    </div>
                  ))}
                </div>
              ),
            },
            ...FAMILIES.map(([name, stack, weight]) => ({
              name: name.replace("Anthropic ", ""),
              view: (
                <div
                  className="stg-pop whitespace-nowrap"
                  style={{
                    fontFamily: stack,
                    fontWeight: weight,
                    fontSize: 28,
                    lineHeight: "36px",
                  }}
                >
                  {SAMPLE}
                </div>
              ),
            })),
          ]}
        />
      </div>
    </Specimen>
  )
}

// The file's breakpoint frames, by width, and the grid's columns at each.
const FRAMES = [
  ["Mobile", 390, 4],
  ["Tablet", 768, 12],
  ["Laptop", 1280, 12],
  ["Desktop", 1512, 12],
  ["Desktop XXL", 1920, 12],
] as const

const CORNERS = RADII.filter((_, i) => i % 2 && i < 10)

/** One frame that becomes each breakpoint's in turn, under its name. */
function Frames() {
  const { at, ref } = useReel(FRAMES.length, 1000)
  const [name, width, columns] = FRAMES[at]
  return (
    <div ref={ref} className="flex w-full flex-col items-center gap-3">
      <div
        className="stg-morph"
        style={{
          width: `${(width / 1920) * 100}%`,
          minWidth: 40,
          height: 44,
          display: "grid",
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          columnGap: "3%",
          paddingInline: "4%",
          background: "var(--ads-bg-2)",
          borderRadius: 4,
          outline: "1px solid var(--ads-border-2)",
        }}
      >
        {Array.from({ length: columns }, (_, i) => (
          <div key={i} style={{ background: "var(--ads-bg-4)" }} />
        ))}
      </div>
      <div className="ads-caption-2 whitespace-nowrap">
        {name} · {width} · {columns} columns
      </div>
    </div>
  )
}

/** One box whose corners become each radius in turn, under its name. */
function Corners() {
  const { at, ref } = useReel(CORNERS.length, 920)
  const [name, px] = CORNERS[at]
  return (
    <div ref={ref} className="flex flex-col items-center gap-3">
      <div
        className="stg-morph h-14 w-28"
        style={{
          borderRadius: Math.min(px, 28),
          background: "var(--ads-bg-3)",
          border: "1px solid var(--ads-border)",
        }}
      />
      <div className="ads-caption-2 whitespace-nowrap">
        {name} · {px}px
      </div>
    </div>
  )
}

function LayoutTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Layout</span>
      <div className="stg-bento-tile">
        <Reel
          time={5000}
          delay={1400}
          scenes={[
            { name: "Breakpoints", view: <Frames /> },
            { name: "Radii", view: <Corners /> },
          ]}
        />
      </div>
    </Specimen>
  )
}

const title = (name: string) => name[0].toUpperCase() + name.slice(1)
const row = (things: Array<React.ReactNode>, gap = "gap-3") => (
  <div className={`flex items-center justify-center ${gap}`}>
    {things.map((thing, i) => (
      <span key={i} className="stg-pop" style={pop(i * 3)}>
        {thing}
      </span>
    ))}
  </div>
)

function ButtonsTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Buttons</span>
      <div className="stg-bento-tile">
        <Reel
          delay={350}
          scenes={[
            // The variants together, a row each: small with an arrow,
            // round, and the icon alone (Leo, 2026-12-11: "show pri sec
            // and tertiary buttons at once"; a scene to each until then).
            {
              name: "Variants",
              view: (
                <div
                  className="stg-matrix"
                  style={{ "--n": 3 } as React.CSSProperties}
                >
                  {VARIANTS.flatMap((name) => [
                    <div key={`${name}-s`} style={{ zoom: 1.05 }}>
                      <Button variant={name} size="small" icon="trailing" />
                    </div>,
                    <div key={`${name}-m`} style={{ zoom: 1.05 }}>
                      <Button variant={name} corner="round" />
                    </div>,
                    <div key={`${name}-i`} style={{ zoom: 1.05 }}>
                      <Button variant={name} icon="only" />
                    </div>,
                  ])}
                </div>
              ),
            },
            // Then the file's "Button Interactive States" board: each
            // variant, with its label and as the icon alone, at rest,
            // hovered, and focused.
            {
              name: "Interactive states",
              view: (
                <Matrix
                  zoom={0.85}
                  cols={["Default", "Hover", "Focus"]}
                  rows={VARIANTS.map((name) => [
                    title(name),
                    ([undefined, "hover", "focus"] as const).map((state) => (
                      <>
                        <Button variant={name} size="small" state={state} />
                        <Button
                          variant={name}
                          size="small"
                          icon="only"
                          state={state}
                        />
                      </>
                    )),
                  ])}
                />
              ),
            },
            {
              name: "Disabled",
              view: row(
                VARIANTS.map((name) => (
                  <Button key={name} variant={name} size="small" disabled />
                ))
              ),
            },
            {
              name: "Sizes",
              view: row([
                <Button key="t" size="tiny" />,
                <Button key="s" size="small" />,
                <Button key="m" size="medium" />,
              ]),
            },
            {
              name: "Corners",
              view: row([
                <Button key="q" corner="squircle" />,
                <Button key="r" corner="round" />,
              ]),
            },
          ]}
        />
      </div>
    </Specimen>
  )
}

function FormsTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Forms</span>
      <div className="stg-bento-tile">
        <Reel
          delay={1750}
          time={3400}
          scenes={[
            {
              name: "Text input",
              view: (
                <div className="stg-pop w-full max-w-[300px]">
                  <TextInput label={null} aria-label="Text input" />
                </div>
              ),
            },
            // The field's six states, as the file sets them out, in one scene.
            {
              name: "Input states",
              view: (
                <States
                  rows
                  zoom={0.9}
                  items={[
                    [
                      "Default",
                      <TextInput
                        key="d"
                        label={null}
                        aria-label="Default"
                        size="small"
                      />,
                    ],
                    [
                      "Hover",
                      <TextInput
                        key="h"
                        label={null}
                        aria-label="Hover"
                        size="small"
                        state="hover"
                      />,
                    ],
                    [
                      "Focus",
                      <TextInput
                        key="f"
                        label={null}
                        aria-label="Focus"
                        size="small"
                        state="focus"
                      />,
                    ],

                    [
                      "Value",
                      <TextInput
                        key="v"
                        label={null}
                        aria-label="Value"
                        size="small"
                        defaultValue="Input value"
                      />,
                    ],
                    [
                      "Error",
                      <TextInput
                        key="e"
                        label={null}
                        aria-label="Error"
                        size="small"
                        error
                        defaultValue="Input value"
                      />,
                    ],
                    [
                      "Disabled",
                      <TextInput
                        key="x"
                        label={null}
                        aria-label="Disabled"
                        size="small"
                        disabled
                      />,
                    ],
                  ]}
                />
              ),
            },
            {
              name: "Input sizes",
              view: (
                <States
                  rows
                  zoom={0.85}
                  items={[
                    [
                      "Small",
                      <TextInput
                        key="s"
                        label={null}
                        aria-label="Small"
                        size="small"
                      />,
                    ],
                    [
                      "Medium",
                      <TextInput
                        key="m"
                        label={null}
                        aria-label="Medium"
                        size="medium"
                      />,
                    ],
                    [
                      "Large",
                      <TextInput
                        key="l"
                        label={null}
                        aria-label="Large"
                        size="large"
                      />,
                    ],
                    [
                      "Larger",
                      <TextInput
                        key="xl"
                        label={null}
                        aria-label="Larger"
                        size="larger"
                      />,
                    ],
                  ]}
                />
              ),
            },
            {
              name: "Field",
              view: (
                <div className="stg-pop w-full" style={{ zoom: 0.62 }}>
                  <TextInput
                    label="Label"
                    help="Help text"
                    message="Error message"
                    error
                    required
                    defaultValue="Input value"
                  />
                </div>
              ),
            },
            // The select ("Dropdown" in the file), and its states.
            {
              name: "Select",
              view: (
                <div
                  className="stg-pop w-full max-w-[300px]"
                  style={{ zoom: 0.8 }}
                >
                  <Select label={null} options={OPTIONS} />
                </div>
              ),
            },
            {
              name: "Select states",
              view: (
                <States
                  rows
                  zoom={0.9}
                  items={[
                    [
                      "Default",
                      <Select
                        key="d"
                        label={null}
                        size="small"
                        options={OPTIONS}
                      />,
                    ],
                    [
                      "Hover",
                      <Select
                        key="h"
                        label={null}
                        size="small"
                        options={OPTIONS}
                        state="hover"
                      />,
                    ],
                    [
                      "Focus",
                      <Select
                        key="f"
                        label={null}
                        size="small"
                        options={OPTIONS}
                        state="focus"
                      />,
                    ],

                    [
                      "Filled",
                      <Select
                        key="v"
                        label={null}
                        size="small"
                        options={OPTIONS}
                        defaultValue="Research"
                      />,
                    ],
                    [
                      "Error",
                      <Select
                        key="e"
                        label={null}
                        size="small"
                        options={OPTIONS}
                        error
                        defaultValue="Research"
                      />,
                    ],
                    [
                      "Disabled",
                      <Select
                        key="x"
                        label={null}
                        size="small"
                        options={OPTIONS}
                        disabled
                      />,
                    ],
                  ]}
                />
              ),
            },
            {
              name: "Select, open",
              view: (
                <div
                  className="stg-select-open w-full"
                  data-fixed
                  style={{ zoom: 0.5 }}
                >
                  <Select label={null} size="small" options={OPTIONS} open />
                </div>
              ),
            },
            {
              name: "Checkbox & Radio",
              view: row(
                [
                  <Checkbox key="c" defaultChecked>
                    On
                  </Checkbox>,
                  <Radio key="1" name="ads-bento-radio" defaultChecked>
                    One
                  </Radio>,
                  <Radio key="2" name="ads-bento-radio">
                    Two
                  </Radio>,
                ],
                "gap-6"
              ),
            },
            {
              name: "Checkbox states",
              view: (
                <States
                  items={[
                    [
                      "Default",
                      <Checkbox key="d" aria-label="Default">
                        {""}
                      </Checkbox>,
                    ],
                    [
                      "Hover",
                      <Checkbox key="h" aria-label="Hover" state="hover">
                        {""}
                      </Checkbox>,
                    ],
                    [
                      "Focus",
                      <Checkbox key="f" aria-label="Focus" state="focus">
                        {""}
                      </Checkbox>,
                    ],
                    [
                      "Checked",
                      <Checkbox key="c" aria-label="Checked" defaultChecked>
                        {""}
                      </Checkbox>,
                    ],
                    [
                      "Mixed",
                      <Checkbox key="m" aria-label="Mixed" indeterminate>
                        {""}
                      </Checkbox>,
                    ],
                    [
                      "Disabled",
                      <Checkbox key="x" aria-label="Disabled" disabled>
                        {""}
                      </Checkbox>,
                    ],
                  ]}
                />
              ),
            },
            {
              name: "Radio states",
              view: (
                <States
                  items={[
                    [
                      "Default",
                      <Radio key="d" name="ads-bento-r-d" aria-label="Default">
                        {""}
                      </Radio>,
                    ],
                    [
                      "Hover",
                      <Radio
                        key="h"
                        name="ads-bento-r-h"
                        aria-label="Hover"
                        state="hover"
                      >
                        {""}
                      </Radio>,
                    ],
                    [
                      "Focus",
                      <Radio
                        key="f"
                        name="ads-bento-r-f"
                        aria-label="Focus"
                        state="focus"
                      >
                        {""}
                      </Radio>,
                    ],
                    [
                      "Selected",
                      <Radio
                        key="c"
                        name="ads-bento-r-c"
                        aria-label="Selected"
                        defaultChecked
                      >
                        {""}
                      </Radio>,
                    ],
                    [
                      "Disabled",
                      <Radio
                        key="x"
                        name="ads-bento-r-x"
                        aria-label="Disabled"
                        disabled
                      >
                        {""}
                      </Radio>,
                    ],
                  ]}
                />
              ),
            },
            {
              name: "Choice sizes",
              view: row(
                [
                  <Checkbox key="s" size="small" defaultChecked>
                    Small
                  </Checkbox>,
                  <Checkbox key="m" size="medium" defaultChecked>
                    Medium
                  </Checkbox>,
                  <Checkbox key="l" size="large" defaultChecked>
                    Large
                  </Checkbox>,
                ],
                "gap-4"
              ),
            },
            {
              name: "Slider",
              view: (
                <div className="stg-pop w-full max-w-[300px]">
                  <Slider size="small" className="stg-forms-slider" />
                </div>
              ),
            },
            {
              name: "Range",
              view: (
                <div className="stg-pop w-full max-w-[300px]">
                  <Slider
                    size="small"
                    defaultValue={[25, 70]}
                    className="stg-forms-slider"
                  />
                </div>
              ),
            },
          ]}
        />
      </div>
    </Specimen>
  )
}

function MenuTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Menu</span>
      <div className="stg-bento-tile">
        <Menu
          label="Menu"
          device="mobile"
          groups={[
            { label: "Research", items: ["Overview", "Economic Index"] },
            { label: "Company", items: ["About", "Careers", "News"] },
          ]}
        />
      </div>
    </Specimen>
  )
}

function TabsTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Groups, Tabs & Pagination</span>
      <div className="stg-bento-tile">
        <Reel
          delay={2450}
          time={3600}
          scenes={[
            // Button Group: its two variants, with labels and with icons,
            // then its states, as the file sets them out.
            {
              name: "Button Group",
              view: (
                <div className="flex flex-col items-center gap-3">
                  {(["secondary", "tertiary"] as const).map((variant, i) => (
                    <span key={variant} className="stg-pop" style={pop(i * 3)}>
                      <ButtonGroup variant={variant} count={4} />
                    </span>
                  ))}
                </div>
              ),
            },
            {
              name: "Icons",
              view: (
                <div className="flex flex-col items-center gap-3">
                  {(["secondary", "tertiary"] as const).map((variant, i) => (
                    <span key={variant} className="stg-pop" style={pop(i * 3)}>
                      <ButtonGroup variant={variant} type="icons" />
                    </span>
                  ))}
                </div>
              ),
            },
            {
              name: "Secondary states",
              view: (
                <States
                  rows
                  zoom={1}
                  items={[
                    [
                      "Default",
                      <ButtonGroup
                        key="Default"
                        variant="secondary"
                        count={3}
                      />,
                    ],
                    [
                      "Hover",
                      <ButtonGroup
                        key="Hover"
                        variant="secondary"
                        count={3}
                        state="hover"
                      />,
                    ],
                    [
                      "Focus",
                      <ButtonGroup
                        key="Focus"
                        variant="secondary"
                        count={3}
                        state="focus"
                      />,
                    ],
                  ]}
                />
              ),
            },
            {
              name: "Tertiary states",
              view: (
                <States
                  rows
                  zoom={1}
                  items={[
                    [
                      "Default",
                      <ButtonGroup
                        key="Default"
                        variant="tertiary"
                        count={3}
                      />,
                    ],
                    [
                      "Hover",
                      <ButtonGroup
                        key="Hover"
                        variant="tertiary"
                        count={3}
                        state="hover"
                      />,
                    ],
                    [
                      "Focus",
                      <ButtonGroup
                        key="Focus"
                        variant="tertiary"
                        count={3}
                        state="focus"
                      />,
                    ],
                  ]}
                />
              ),
            },
            {
              name: "Tabs",
              view: (
                <div className="stg-pop">
                  <Tabs
                    labels={["Overview", "Research", "News"]}
                    idBase="ads-bento-tabs"
                  />
                </div>
              ),
            },
            {
              name: "Pagination",
              view: (
                <div className="stg-pop">
                  <Pagination total={12} />
                </div>
              ),
            },
            // The two ends, where an arrow has nowhere to go.
            {
              name: "Pagination ends",
              view: (
                <States
                  items={[
                    ["First", <Pagination key="a" total={12} page={1} />],
                    ["Middle", <Pagination key="b" total={12} page={6} />],
                    ["Last", <Pagination key="c" total={12} page={12} />],
                  ]}
                  zoom={0.8}
                />
              ),
            },
          ]}
        />
      </div>
    </Specimen>
  )
}

function MarksTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Marks</span>
      <div className="stg-bento-tile">
        <Reel
          delay={2100}
          scenes={[
            {
              name: "Powered by Claude",
              view: row([<PoweredByClaude key="p" />]),
            },
            {
              name: "Play button",
              view: row(
                [<PlayButton key="s" size="small" />, <PlayButton key="l" />],
                "gap-6"
              ),
            },
            {
              name: "Play states",
              view: (
                <States
                  zoom={0.8}
                  items={[
                    ["Default", <PlayButton key="d" size="small" />],
                    [
                      "Hover",
                      <PlayButton key="h" size="small" state="hover" />,
                    ],
                    [
                      "Focus",
                      <PlayButton key="f" size="small" state="focus" />,
                    ],
                  ]}
                />
              ),
            },
          ]}
        />
      </div>
    </Specimen>
  )
}

// Four more tiles, in two more columns of the row (Leo, 2026-12-11: "add
// more masonry items to atoms & molecules"): the type scale, the audio
// player, a post's metadata, and its topic and date. All four are the
// docs' own components and classes.

// The scale's styles, largest to smallest, at the sizes the file gives a
// phone (the classes are fluid; `--ads-vw` says how wide the page is).
const SCALE = [
  ["Display 1", "ads-display-1"],
  ["Heading 1", "ads-heading-1"],
  ["Heading 3", "ads-heading-3"],
  ["Body 1", "ads-body-1"],
  ["Body 3", "ads-body-3"],
] as const

function ScaleTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Type Scale</span>
      <div className="stg-bento-tile">
        <div
          className="stg-scale"
          style={{ "--ads-vw": "390px" } as React.CSSProperties}
        >
          {SCALE.map(([name, style]) => (
            <div key={name} className="stg-scale-row">
              <span className="ads-caption-2">{name}</span>
              <span className={style}>Aa</span>
            </div>
          ))}
        </div>
      </div>
    </Specimen>
  )
}

function AudioTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Audio Player</span>
      <div className="stg-bento-tile">
        <Reel
          delay={1200}
          scenes={[
            {
              name: "Article",
              view: (
                <div className="w-full" style={{ zoom: 0.8 }}>
                  <AudioPlayer version={2} />
                </div>
              ),
            },
            {
              name: "Podcast",
              view: (
                <div className="w-full" style={{ zoom: 0.8 }}>
                  <AudioPlayer version={1} />
                </div>
              ),
            },
          ]}
        />
      </div>
    </Specimen>
  )
}

function MetaTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Metadata</span>
      <div className="stg-bento-tile">
        <Reel
          delay={1700}
          scenes={[
            {
              name: "Values",
              view: (
                <div className="w-full" style={{ zoom: 0.85 }}>
                  <AnalysisMetadata value="mono" />
                  <AnalysisMetadata value="link" />
                  <AnalysisMetadata value="list">
                    <span>Name One</span>
                    <span>Name Two</span>
                  </AnalysisMetadata>
                  <AnalysisMetadata value="share" />
                </div>
              ),
            },
            {
              name: "Table of contents",
              view: (
                <div className="w-full" style={{ zoom: 0.85 }}>
                  {SECTIONS.slice(0, 5).map((label, i) => (
                    <AnalysisMetadata
                      key={label}
                      value="toc"
                      number={String(i + 1).padStart(2, "0")}
                      label={label}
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

function TopicTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Topic & Date</span>
      <div className="stg-bento-tile">
        <TopicDate />
      </div>
    </Specimen>
  )
}
