import { Item, Tooltip } from "@/components/work/claude/pages/overlays"
import {
  Button,
  CarouselUi,
  Check,
  Switch,
  TextInput,
  VARIANTS,
} from "@/components/work/claude/specimens"
import { Select, Tabs } from "@/components/work/claude/pages/disclosure"
import { STYLES } from "@/components/work/claude/pages/typography"
import { useState } from "react"
import { Specimen } from "@/components/work/claude/ui"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import { Matrix, Reel, States, pop } from "@/components/stage/reel"

// The Claude.com molecules on the Stage, as tiles of a bento box (the box
// itself, with the atoms' tiles in it too, is claude-basics.tsx)
// (Leo, 2026-12-09: "button forms menus and tooltips should all be 1
// segment, it can all fit on stage, maybe as bentobox"): a tile each for
// the buttons, the form controls, the menu, and the tooltip, tried in turn
// by one demo cursor. The tiles are the docs' own components
// (specimens.tsx, pages/overlays.tsx), a few of each, not the docs' full
// figures. Laid out by `.stg-bento` in src/stage.css.

// A tile is a show reel now (reel.tsx), so the cursor presses whatever its
// scene is showing: a step whose thing is not on screen is passed over.
const BUTTONS: Array<DemoStep> = [
  { on: ".stg-m-buttons .cds-btn", nth: 0, click: true },
  { on: ".stg-m-buttons .cds-btn", nth: 1, click: true },
  { on: ".stg-m-buttons .cds-btn", nth: 2, click: true, rest: 700 },
]

const checkbox = '.stg-m-forms .cds-check input[type="checkbox"]'

// Each control is pressed twice, so it comes back to how it started.
const FORMS: Array<DemoStep> = [
  { on: ".stg-m-forms .cds-input", nth: 0, type: "Thank-you note" },
  { on: ".stg-m-forms .cds-input .cds-btn", click: true },
  { on: checkbox, nth: 0, click: true },
  { on: checkbox, nth: 0, click: true, rest: 300 },
  { on: '.stg-m-forms input[name="bento-radio"]', nth: 1, click: true },
  { on: '.stg-m-forms input[name="bento-radio"]', nth: 0, click: true },
  { on: ".stg-m-forms .cds-switch input", nth: 0, click: true },
  { on: ".stg-m-forms .cds-switch input", nth: 0, click: true, rest: 600 },
]

const MENU: Array<DemoStep> = [
  { on: ".stg-m-menu .cds-menu-item", text: "Claude Code" },
  { on: ".stg-m-menu .cds-menu-item", text: "Opus" },
  { on: ".stg-m-menu .cds-menu-item", text: "Sonnet" },
  { on: ".stg-m-menu .cds-menu-item", text: "Haiku", click: true, rest: 700 },
]

const TOOLTIP: Array<DemoStep> = [
  { on: ".stg-m-tooltip .cds-tip", rest: 2800 },
  { on: ".cds-tip-text", at: [0.8, 0.1], rest: 1600 },
]

// One cursor for the whole box, going from one tile to the next (Leo,
// 2026-12-09: "for bento boxes, 1 demo cursor bouncing from 1 to the
// other"; each tile had its own until then).
// The tiles added on 2026-12-11: the tabs gone through, the select opened
// and shut, and the carousel's controls stepped along and back.
const MORE: Array<DemoStep> = [
  { on: ".stg-x-tabs .cds-tab", nth: 1, click: true, rest: 600 },
  { on: ".stg-x-tabs .cds-tab", nth: 2, click: true, rest: 600 },
  { on: ".stg-x-tabs .cds-tab", nth: 0, click: true, rest: 400 },
  { on: ".stg-x-select .cds-select", nth: 0, click: true, rest: 900 },
  { on: ".stg-x-select .cds-select", nth: 0, click: true, rest: 400 },
  { on: ".stg-x-carousel .cds-btn", nth: 1, click: true, rest: 400 },
  { on: ".stg-x-carousel .cds-btn", nth: 1, click: true, rest: 400 },
  { on: ".stg-x-carousel .cds-btn", nth: 0, click: true, rest: 600 },
]

export const MOLECULE_STEPS = [
  ...BUTTONS,
  ...FORMS,
  ...MENU,
  ...TOOLTIP,
  ...MORE,
]

const title = (name: string) => name[0].toUpperCase() + name.slice(1)

export function ButtonsTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Buttons</span>
      <div className="stg-bento-tile">
        <Reel
          delay={350}
          scenes={[
            // The variants together, a row each: small, medium, and the
            // icon alone (Leo, 2026-12-11: "show pri sec and tertiary
            // buttons at once"; a scene to each until then).
            {
              name: "Variants",
              view: (
                <div
                  className="stg-matrix"
                  style={{ "--n": 3 } as React.CSSProperties}
                >
                  {VARIANTS.flatMap((name) => [
                    <div key={`${name}-s`} style={{ zoom: 0.95 }}>
                      <Button variant={name} size="small" />
                    </div>,
                    <div key={`${name}-m`} style={{ zoom: 0.95 }}>
                      <Button variant={name} />
                    </div>,
                    <div key={`${name}-i`} style={{ zoom: 0.95 }}>
                      <Button variant={name} icon="only" />
                    </div>,
                  ])}
                </div>
              ),
            },
            // Then every variant at rest, hovered, and focused, with its
            // label and as the icon alone, set out as Anthropic.com's
            // "Button Interactive States" board is.
            {
              name: "Interactive states",
              view: (
                <Matrix
                  zoom={0.78}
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
              name: "Sizes",
              view: (
                <States
                  items={[
                    ["Small", <Button key="s" size="small" />],
                    ["Medium", <Button key="m" size="medium" />],
                    ["Large", <Button key="l" size="large" />],
                  ]}
                />
              ),
            },
            {
              name: "Icon",
              view: (
                <div className="flex items-center justify-center gap-3">
                  {(["none", "leading", "trailing"] as const).map((icon, i) => (
                    <span key={icon} className="stg-pop" style={pop(i * 3)}>
                      <Button size="small" icon={icon} />
                    </span>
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

export function FormsTile({ className }: { className: string }) {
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
                <div className="stg-pop flex w-full justify-center">
                  <TextInput trailing="button" />
                </div>
              ),
            },
            {
              name: "Input states",
              view: (
                <States
                  rows
                  zoom={0.9}
                  items={[
                    ["Default", <TextInput key="d" />],
                    ["Focus", <TextInput key="f" state="focus" />],
                    [
                      "Value",
                      <TextInput
                        key="v"
                        trailing="icon"
                        defaultValue="Thank-you note"
                      />,
                    ],
                  ]}
                />
              ),
            },
            {
              name: "Input variants",
              view: (
                <States
                  rows
                  zoom={0.9}
                  items={[
                    ["Leading", <TextInput key="l" leading />],
                    ["Trailing", <TextInput key="t" trailing="icon" />],
                    ["Action", <TextInput key="b" trailing="button" />],
                  ]}
                />
              ),
            },
            {
              name: "Input sizes",
              view: (
                <States
                  rows
                  zoom={0.9}
                  items={[
                    ["Medium", <TextInput key="m" />],
                    ["Larger", <TextInput key="l" size="larger" />],
                  ]}
                />
              ),
            },
            {
              name: "Checkbox & Radio",
              view: (
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
                  {[
                    <Check key="c" defaultChecked>
                      Selected
                    </Check>,
                    <Check
                      key="1"
                      type="radio"
                      name="bento-radio"
                      defaultChecked
                    >
                      One
                    </Check>,
                    <Check key="2" type="radio" name="bento-radio">
                      Two
                    </Check>,
                  ].map((control, i) => (
                    <span key={i} className="stg-pop" style={pop(i * 3)}>
                      {control}
                    </span>
                  ))}
                </div>
              ),
            },
            {
              name: "Checkbox states",
              view: (
                <States
                  items={[
                    ["Default", <Check key="d">{""}</Check>],
                    [
                      "Hover",
                      <Check key="h" state="hover">
                        {""}
                      </Check>,
                    ],
                    [
                      "Focus",
                      <Check key="f" state="focus">
                        {""}
                      </Check>,
                    ],
                    [
                      "Checked",
                      <Check key="c" defaultChecked>
                        {""}
                      </Check>,
                    ],
                    [
                      "Mixed",
                      <Check key="m" indeterminate>
                        {""}
                      </Check>,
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
                      <Check key="d" type="radio" name="bento-r-d">
                        {""}
                      </Check>,
                    ],
                    [
                      "Hover",
                      <Check
                        key="h"
                        type="radio"
                        name="bento-r-h"
                        state="hover"
                      >
                        {""}
                      </Check>,
                    ],
                    [
                      "Focus",
                      <Check
                        key="f"
                        type="radio"
                        name="bento-r-f"
                        state="focus"
                      >
                        {""}
                      </Check>,
                    ],
                    [
                      "Selected",
                      <Check
                        key="c"
                        type="radio"
                        name="bento-r-c"
                        defaultChecked
                      >
                        {""}
                      </Check>,
                    ],
                  ]}
                />
              ),
            },
            {
              name: "Switch",
              view: (
                <div className="flex items-center justify-center gap-6">
                  {[
                    <Switch key="on" defaultChecked>
                      On
                    </Switch>,
                    <Switch key="blue" tone="blue" defaultChecked>
                      Blue
                    </Switch>,
                  ].map((control, i) => (
                    <span key={i} className="stg-pop" style={pop(i * 3)}>
                      {control}
                    </span>
                  ))}
                </div>
              ),
            },
            {
              name: "Switch states",
              view: (
                <States
                  zoom={0.8}
                  items={[
                    ["Off", <Switch key="o">{""}</Switch>],
                    [
                      "Hover",
                      <Switch key="h" state="hover">
                        {""}
                      </Switch>,
                    ],
                    [
                      "Focus",
                      <Switch key="f" state="focus">
                        {""}
                      </Switch>,
                    ],
                    [
                      "On",
                      <Switch key="n" defaultChecked>
                        {""}
                      </Switch>,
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

export function MenuTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Menu</span>
      <div className="stg-bento-tile">
        <div className="cds-menu" role="group" aria-label="Navigation menu">
          <div className="cds-menu-header">Products</div>
          <Item>Claude</Item>
          <Item>Claude Code</Item>
          <div className="cds-menu-rule" />
          <div className="cds-menu-header">Models</div>
          <Item external>Opus</Item>
          <Item external>Sonnet</Item>
          <Item external>Haiku</Item>
        </div>
      </div>
    </Specimen>
  )
}

export function TooltipTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Tooltip</span>
      <div className="stg-bento-tile">
        <Tooltip />
      </div>
    </Specimen>
  )
}

// Four more tiles, in two more columns of the row (Leo, 2026-12-11: "add
// more masonry items to atoms & molecules"): the type scale, tabs, the
// select, and a carousel's controls, each the docs' own component.

// The scale's styles, a few of the fifteen, at the sizes the system gives
// a phone (the classes are fluid; `--cds-vw` says how wide the page is).
const SCALE = [0, 2, 5, 10, 13].map((i) => STYLES[i])

export function ScaleTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Type Scale</span>
      <div className="stg-bento-tile">
        <div
          className="stg-scale"
          style={{ "--cds-vw": "20rem" } as React.CSSProperties}
        >
          {SCALE.map(([name, style]) => (
            <div key={name} className="stg-scale-row">
              <span className="cds-caption">{name}</span>
              <span className={style}>Aa</span>
            </div>
          ))}
        </div>
      </div>
    </Specimen>
  )
}

export function TabsTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Tabs</span>
      <div className="stg-bento-tile">
        <Reel
          delay={1300}
          scenes={[
            { name: "Small", view: <Tabs size="small" max={3} /> },
            { name: "Icons", view: <Tabs size="small" icons max={3} /> },
          ]}
        />
      </div>
    </Specimen>
  )
}

export function SelectTile({ className }: { className: string }) {
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Select</span>
      <div className="stg-bento-tile">
        <Select />
      </div>
    </Specimen>
  )
}

export function CarouselTile({ className }: { className: string }) {
  const [at, setAt] = useState(1)
  return (
    <Specimen className={className}>
      <span className="stg-tile-cap">Carousel Controls</span>
      <div className="stg-bento-tile">
        <CarouselUi
          count={5}
          current={at}
          size="small"
          ends
          onStep={(by) => setAt((now) => Math.max(0, Math.min(4, now + by)))}
          onPick={setAt}
        />
      </div>
    </Specimen>
  )
}
