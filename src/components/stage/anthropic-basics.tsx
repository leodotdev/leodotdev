import {
  Button,
  Checkbox,
  PlayButton,
  Radio,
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
  Pagination,
  Tabs,
} from "@/components/work/anthropic/pages/molecules/controls"
import { Menu } from "@/components/work/anthropic/pages/molecules/menu"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import { Specimen } from "@/components/work/claude/ui"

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

const button = (name: string) =>
  `.stg-m-buttons .ads-btn[data-variant="${name}"]`

const STEPS: Array<DemoStep> = [
  { on: button("primary"), nth: 0, click: true },
  { on: button("secondary"), nth: 1, click: true },
  { on: button("tertiary"), nth: 2, click: true, rest: 600 },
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
]

export function AnthropicBasics() {
  return (
    <div className="stg-zoom">
      <DemoCursor steps={STEPS} className="stg-bento stg-basics">
        <ColorTile className="stg-span-5" />
        <TypeTile className="stg-span-4" />
        <LayoutTile className="stg-span-3" />
        <ButtonsTile className="stg-span-5 stg-m-buttons" />
        <FormsTile className="stg-span-4 stg-m-forms" />
        <MenuTile className="stg-span-3 stg-rows-2 stg-m-menu" />
        <TabsTile className="stg-span-5 stg-m-tabs" />
        <MarksTile className="stg-span-4" />
      </DemoCursor>
    </div>
  )
}

function ColorTile({ className }: { className: string }) {
  // The sixteen secondary colors, each darker one over its lighter partner.
  const deep = SECONDARY.filter((_, i) => i % 2 === 0)
  const pale = SECONDARY.filter((_, i) => i % 2 === 1)
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Color</span>
      <div className="stg-bento-tile flex-col gap-2">
        <div className="flex justify-center gap-[3px]">
          {GRAYS.map(([step, value], i) => (
            <div
              key={step}
              title={value}
              className="h-12 w-[11px] rounded-[2px]"
              style={{
                background: value,
                outline: i < 2 ? "1px solid var(--ads-border-2)" : undefined,
                outlineOffset: -1,
              }}
            />
          ))}
        </div>
        {[deep, pale].map((row, i) => (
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

function TypeTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Typography</span>
      <div className="stg-bento-tile flex-col !items-stretch gap-3">
        <div className="grid flex-1 grid-cols-3 items-center">
          {FAMILIES.map(([name, stack, weight]) => (
            <div
              key={name}
              className="flex flex-col items-center gap-3 text-center"
            >
              {/* Set in the sans for all three, the sample adding no
                  height, so the three baselines line up. */}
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
        <div className="ads-heading-6-serif">AI that thinks with you</div>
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

function LayoutTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Layout</span>
      <div className="stg-bento-tile flex-col !items-stretch gap-3">
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5">
          {FRAMES.map(([name, width, columns]) => (
            // The frame, as a share of the widest.
            <div
              key={name}
              title={name}
              style={{
                width: `${(width / 1920) * 100}%`,
                minWidth: 48,
                height: 16,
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
          ))}
        </div>
        <div className="grid grid-cols-5 gap-2">
          {RADII.filter((_, i) => i % 2 && i < 10).map(([name, px]) => (
            <div
              key={name}
              title={`${name} ${px}px`}
              className="aspect-[2/1]"
              style={{
                borderRadius: Math.min(px, 28),
                background: "var(--ads-bg-3)",
                border: "1px solid var(--ads-border)",
              }}
            />
          ))}
        </div>
      </div>
    </Specimen>
  )
}

function ButtonsTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Buttons</span>
      <div className="stg-bento-tile">
        <div className="stg-bento-btns grid grid-cols-[repeat(3,auto)] items-center justify-center gap-x-3 gap-y-2">
          {VARIANTS.map((name) => [
            <Button key="s" variant={name} size="small" icon="trailing" />,
            <Button key="m" variant={name} corner="round" />,
            <Button key="only" variant={name} icon="only" />,
          ])}
        </div>
      </div>
    </Specimen>
  )
}

function FormsTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Forms</span>
      <div className="stg-bento-tile">
        {/* One column of one width in the middle of the tile, every row
            as wide as it: the field, the three choices spread across, and
            the slider (Leo, 2026-12-09: "can be nicer laid out"; the field
            ran the tile's width over a short slider at the left). */}
        <div className="stg-forms-col flex w-full max-w-[300px] flex-col">
          <TextInput label={null} aria-label="Text input" />
          <div className="flex items-center justify-between gap-3">
            <Checkbox defaultChecked>On</Checkbox>
            <Radio name="ads-bento-radio" defaultChecked>
              One
            </Radio>
            <Radio name="ads-bento-radio">Two</Radio>
          </div>
          <Slider size="small" className="stg-forms-slider" />
        </div>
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
      <span className="stg-tile-cap">Tabs & Pagination</span>
      <div className="stg-bento-tile flex-col gap-5">
        <Tabs
          labels={["Overview", "Research", "News"]}
          idBase="ads-bento-tabs"
        />
        <Pagination total={12} />
      </div>
    </Specimen>
  )
}

function MarksTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Marks</span>
      <div className="stg-bento-tile gap-8">
        <PoweredByClaude />
        <PlayButton size="small" />
      </div>
    </Specimen>
  )
}
