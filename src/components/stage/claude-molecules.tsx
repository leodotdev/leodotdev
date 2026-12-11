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
import { Board, Matrix, Reel } from "@/components/stage/reel"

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
            // Every variant at once, a row each, across the button's
            // properties: small, medium, and large, with no icon, the icon
            // leading, and the icon alone (Leo, 2026-12-11: "show as many
            // button variants at once in nice matrix"; there was a scene
            // to each variant, then one of three buttons a row, and scenes
            // of their own for Sizes and Icon).
            {
              name: "Variants",
              view: (
                <div
                  className="stg-matrix stg-matrix-tight"
                  style={{ "--n": 6 } as React.CSSProperties}
                >
                  {VARIANTS.flatMap((name) =>
                    [
                      <Button key="s" variant={name} size="small" />,
                      <Button key="m" variant={name} />,
                      <Button key="l" variant={name} size="large" />,
                      <Button
                        key="n"
                        variant={name}
                        size="small"
                        icon="none"
                      />,
                      <Button
                        key="b"
                        variant={name}
                        size="small"
                        icon="leading"
                      />,
                      <Button key="i" variant={name} icon="only" />,
                    ].map((button, i) => (
                      <div key={`${name}-${i}`} style={{ zoom: 0.85 }}>
                        {button}
                      </div>
                    ))
                  )}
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
                  zoom={0.9}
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
            // Every state at once (Leo, 2026-12-11: "do the same for forms,
            // show as many states at once"): the text input's states,
            // variants, and sizes in two columns, and beside them the
            // checkbox's, the radio's, and the switch's states, a line
            // each. No labels; there was a scene to each. (The system's
            // stylesheet has no disabled or error style for these.)
            {
              name: "States",
              view: (
                <div className="stg-forms" data-lay="stack">
                  <div className="stg-forms-fields">
                    {[
                      <div key="0" data-fixed style={{ zoom: 0.8 }}>
                        <TextInput />
                      </div>,
                      <div key="1" data-fixed style={{ zoom: 0.8 }}>
                        <TextInput state="focus" />
                      </div>,
                      <div key="2" data-fixed style={{ zoom: 0.8 }}>
                        <TextInput
                          trailing="icon"
                          defaultValue="Thank-you note"
                        />
                      </div>,
                      <div key="3" data-fixed style={{ zoom: 0.8 }}>
                        <TextInput leading />
                      </div>,
                      <div key="4" data-fixed style={{ zoom: 0.8 }}>
                        <TextInput trailing="icon" />
                      </div>,
                      <div key="5" data-fixed style={{ zoom: 0.8 }}>
                        <TextInput trailing="button" />
                      </div>,
                      <div key="6" data-fixed style={{ zoom: 0.8 }}>
                        <TextInput size="larger" />
                      </div>,
                      <div key="7" data-fixed style={{ zoom: 0.8 }}>
                        <TextInput size="larger" trailing="button" />
                      </div>,
                    ]}
                  </div>
                  <div className="stg-forms-side">
                    <div className="stg-forms-line" data-fixed>
                      <Check key="d">{""}</Check>
                      <Check key="h" state="hover">
                        {""}
                      </Check>
                      <Check key="f" state="focus">
                        {""}
                      </Check>
                      <Check key="c" defaultChecked>
                        {""}
                      </Check>
                      <Check key="m" indeterminate>
                        {""}
                      </Check>
                    </div>
                    <div className="stg-forms-line" data-fixed>
                      <Check key="d" type="radio" name="bento-r-d">
                        {""}
                      </Check>
                      <Check
                        key="h"
                        type="radio"
                        name="bento-r-h"
                        state="hover"
                      >
                        {""}
                      </Check>
                      <Check
                        key="f"
                        type="radio"
                        name="bento-r-f"
                        state="focus"
                      >
                        {""}
                      </Check>
                      <Check
                        key="c"
                        type="radio"
                        name="bento-r-c"
                        defaultChecked
                      >
                        {""}
                      </Check>
                    </div>
                    <div
                      className="stg-forms-line"
                      data-fixed
                      style={{ zoom: 0.88 }}
                    >
                      <Switch key="o">{""}</Switch>
                      <Switch key="h" state="hover">
                        {""}
                      </Switch>
                      <Switch key="f" state="focus">
                        {""}
                      </Switch>
                      <Switch key="n" defaultChecked>
                        {""}
                      </Switch>
                      <Switch key="b" tone="blue" defaultChecked>
                        {""}
                      </Switch>
                    </div>
                  </div>
                </div>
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
        <Board
          lay="column"
          gap={18}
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
