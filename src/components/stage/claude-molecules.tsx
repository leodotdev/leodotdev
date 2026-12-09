import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { Item, Tooltip } from "@/components/work/claude/pages/overlays"
import {
  Button,
  Check,
  Switch,
  TextInput,
  VARIANTS,
} from "@/components/work/claude/specimens"
import { Specimen } from "@/components/work/claude/ui"
import type { DemoStep } from "@/components/work/claude/demo-cursor"

// The Claude.com molecules on the Stage, all four at once as a bento box
// (Leo, 2026-12-09: "button forms menus and tooltips should all be 1
// segment, it can all fit on stage, maybe as bentobox"): a tile each for
// the buttons, the form controls, the menu, and the tooltip, tried in turn
// by one demo cursor. The tiles are the docs' own components
// (specimens.tsx, pages/overlays.tsx), a few of each, not the docs' full
// figures. Laid out by `.stg-bento` in src/stage.css.

const variant = (name: string) =>
  `.stg-bento-a .cds-btn[data-variant="${name}"]`

const BUTTONS: Array<DemoStep> = [
  { on: variant("primary"), nth: 0, click: true },
  { on: variant("secondary"), nth: 1, click: true },
  { on: variant("tertiary"), nth: 2, click: true },
  { on: variant("clay"), nth: 3, click: true, rest: 700 },
]

const checkbox = '.stg-bento-b .cds-check input[type="checkbox"]'

// Each control is pressed twice, so it comes back to how it started.
const FORMS: Array<DemoStep> = [
  { on: ".stg-bento-b .cds-input", nth: 0, type: "A week in Lisbon" },
  { on: ".stg-bento-b .cds-input", nth: 1, type: "Thank-you note" },
  { on: ".stg-bento-b .cds-input .cds-btn", click: true },
  { on: checkbox, nth: 0, click: true },
  { on: checkbox, nth: 0, click: true, rest: 300 },
  { on: '.stg-bento-b input[name="bento-radio"]', nth: 1, click: true },
  { on: '.stg-bento-b input[name="bento-radio"]', nth: 0, click: true },
  { on: ".stg-bento-b .cds-switch input", nth: 0, click: true },
  { on: ".stg-bento-b .cds-switch input", nth: 0, click: true, rest: 600 },
]

const MENU: Array<DemoStep> = [
  { on: ".stg-bento-c .cds-menu-item", text: "Claude Code" },
  { on: ".stg-bento-c .cds-menu-item", text: "Opus" },
  { on: ".stg-bento-c .cds-menu-item", text: "Sonnet" },
  { on: ".stg-bento-c .cds-menu-item", text: "Haiku", click: true, rest: 700 },
]

const TOOLTIP: Array<DemoStep> = [
  { on: ".stg-bento-d .cds-tip", rest: 2800 },
  { on: ".cds-tip-text", at: [0.8, 0.1], rest: 1600 },
]

// One cursor for the whole box, going from one tile to the next (Leo,
// 2026-12-09: "for bento boxes, 1 demo cursor bouncing from 1 to the
// other"; each tile had its own until then).
const STEPS = [...BUTTONS, ...FORMS, ...MENU, ...TOOLTIP]

export function MoleculesBento() {
  return (
    <div className="stg-zoom">
      <DemoCursor steps={STEPS} className="stg-bento">
        <Specimen className="stg-bento-a">
          <div className="stg-bento-tile">
            <div className="stg-bento-btns grid grid-cols-[repeat(4,auto)] items-center justify-center gap-x-4 gap-y-5">
              {VARIANTS.map((name) => [
                <Button key="s" variant={name} size="small" />,
                <Button key="m" variant={name} />,
                <Button key="lead" variant={name} icon="leading" />,
                <Button key="only" variant={name} icon="only" />,
              ])}
            </div>
          </div>
        </Specimen>

        <Specimen className="stg-bento-b">
          <div className="stg-bento-tile">
            <div className="flex w-full flex-col gap-4">
              <TextInput leading />
              <TextInput trailing="button" />
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-2">
                <Check defaultChecked>Selected</Check>
                <Check type="radio" name="bento-radio" defaultChecked>
                  One
                </Check>
                <Check type="radio" name="bento-radio">
                  Two
                </Check>
                <Switch defaultChecked>On</Switch>
              </div>
            </div>
          </div>
        </Specimen>

        <Specimen className="stg-bento-c">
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

        <Specimen className="stg-bento-d">
          <div className="stg-bento-tile !items-start">
            <Tooltip />
          </div>
        </Specimen>
      </DemoCursor>
    </div>
  )
}
