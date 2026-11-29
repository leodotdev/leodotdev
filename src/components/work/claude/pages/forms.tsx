import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { Check, Switch, TextInput } from "@/components/work/claude/specimens"
import {
  Cell,
  Figure,
  Section,
  Specimen,
  ThemeStrip,
} from "@/components/work/claude/ui"
import type { DemoStep } from "@/components/work/claude/demo-cursor"

// What the demo cursor tries on the text inputs: it writes in a few of them
// and sends one. The fields are emptied again when it starts over. Its notes
// are the file's own, from the designers' notes on the Text Input's boards
// on the Molecules page and from the component's properties; for the two
// that are about a field as drawn (at rest, focused) it only goes there.
const INPUT_DEMO: Array<DemoStep> = [
  {
    on: ".cds-input",
    nth: 0,
    at: [0.5, 0.5],
    idle: true,
    note: {
      kind: "direction",
      title: "At rest",
      text: "At rest the field is quiet. I chose its fill and stroke from the client’s palette for each theme.",
    },
  },
  { on: ".cds-input", nth: 0, type: "A week in Lisbon" },
  {
    on: ".cds-input",
    nth: 1,
    type: "Sourdough starter",
    note: {
      kind: "concept",
      title: "Icon",
      text: "Icons lead, trail, or both, or the trailing one is a button. The icons were supplied; the field’s layout was ours.",
    },
  },
  { on: ".cds-input", nth: 4, type: "Thank-you note" },
  { on: ".cds-input .cds-btn", click: true },
  {
    on: ".cds-input",
    nth: 5,
    at: [0.5, 0.5],
    idle: true,
    note: {
      kind: "concept",
      title: "Focus",
      text: "An outline set off from the field. Focus states were part of the accessibility practice I worked to.",
    },
  },
  { on: ".cds-input", nth: 6, type: "A haiku about fog", rest: 600 },
]

const INPUT_THEMES_DEMO: Array<DemoStep> = [
  {
    on: ".cds-input",
    nth: 0,
    type: "Hello",
    note: {
      kind: "direction",
      title: "Themes",
      text: "The field on every theme. I decided its colors on each and contrast tested the text, placeholder, and stroke.",
      on: "[data-figure]",
    },
  },
  { on: ".cds-input", nth: 2, type: "Hello" },
  { on: ".cds-input", nth: 4, type: "Hello", rest: 600 },
]

const checkbox = '.cds-check input[type="checkbox"]'

// Each control is pressed twice, so it changes and comes back to what its
// label says before the cursor moves on. The radios swap and swap back.
// Between the checkboxes and the radios it stops by the checkbox drawn
// hovered, for the file's note on the two strokes.
const CHECK_DEMO: Array<DemoStep> = [
  {
    on: checkbox,
    nth: 0,
    click: true,
    note: {
      kind: "concept",
      title: "Selected",
      text: "Unselected, selected, or indeterminate. I drew every state, so none had to be guessed in the build.",
    },
  },
  { on: checkbox, nth: 0, click: true, rest: 300 },
  { on: checkbox, nth: 1, click: true },
  { on: checkbox, nth: 1, click: true, rest: 300 },
  {
    on: '.cds-check:has(input[type="checkbox"][data-state="hover"])',
    idle: true,
    note: {
      kind: "direction",
      title: "Stroke",
      text: "A quieter stroke at rest, a stronger one on hover. I picked both from the palette, per theme.",
      on: '.cds-check input[type="checkbox"][data-state="hover"]',
    },
  },
  { on: 'input[name="radio-demo"]', nth: 0, click: true },
  {
    on: 'input[name="radio-demo"]',
    nth: 1,
    click: true,
    note: {
      kind: "concept",
      title: "Radio",
      text: "Checkboxes take several answers, radios one. I kept the two looking like a pair.",
    },
  },
  {
    on: ".cds-switch input",
    nth: 0,
    click: true,
    note: {
      kind: "concept",
      title: "Switch",
      text: "A sliding control with its label beside it. I set the label from the type ramp and the gap from the spacing scale.",
    },
  },
  { on: ".cds-switch input", nth: 0, click: true, rest: 300 },
  { on: ".cds-switch input", nth: 2, click: true },
  { on: ".cds-switch input", nth: 2, click: true, rest: 300 },
]

// A switch in the first, middle and last theme, on and back off.
const CHECK_THEMES_DEMO: Array<DemoStep> = [
  {
    on: ".cds-switch input",
    nth: 0,
    click: true,
    note: {
      kind: "direction",
      title: "Themes",
      text: "The switch on every theme. Its on and off colors were ours to choose, and to contrast test.",
      on: "[data-figure]",
    },
  },
  { on: ".cds-switch input", nth: 0, click: true, rest: 300 },
  { on: ".cds-switch input", nth: 4, click: true },
  { on: ".cds-switch input", nth: 4, click: true, rest: 300 },
  { on: ".cds-switch input", nth: 8, click: true },
  { on: ".cds-switch input", nth: 8, click: true, rest: 300 },
]

export function FormsDoc() {
  return (
    <>
      <Section
        title="Text Input"
        caption="Five icon arrangements in two sizes: ten variants. The input on each theme."
      >
        <Specimen figure>
          <DemoCursor
            steps={INPUT_DEMO}
            className="grid justify-center gap-x-8 gap-y-6 p-6 sm:grid-cols-[repeat(2,minmax(0,20rem))] md:p-8 xl:grid-cols-[repeat(3,minmax(0,20rem))]"
          >
            <Cell label="No icon">
              <TextInput />
            </Cell>
            <Cell label="Leading icon">
              <TextInput leading />
            </Cell>
            <Cell label="Trailing icon">
              <TextInput trailing="icon" />
            </Cell>
            <Cell label="Both, with a value">
              <TextInput leading trailing="icon" defaultValue="Value" />
            </Cell>
            <Cell label="Trailing button">
              <TextInput trailing="button" />
            </Cell>
            <Cell label=":focus">
              <TextInput leading state="focus" />
            </Cell>
            <Cell label="Larger">
              <TextInput size="larger" leading />
            </Cell>
          </DemoCursor>
        </Specimen>
        <Figure>
          <DemoCursor steps={INPUT_THEMES_DEMO}>
            <ThemeStrip>
              <TextInput leading />
            </ThemeStrip>
          </DemoCursor>
        </Figure>
      </Section>

      <Section
        title="Checkbox, Radio & Switch"
        caption="The form controls on each theme."
      >
        <Figure>
          <Specimen>
            <DemoCursor
              steps={CHECK_DEMO}
              className="grid justify-center gap-x-16 gap-y-8 p-6 sm:grid-cols-[repeat(3,auto)] md:p-8"
            >
              <Cell label="Checkbox" className="flex-col !items-start">
                <Check>Not selected</Check>
                <Check defaultChecked>Selected</Check>
                <Check indeterminate>Indeterminate</Check>
                <Check state="hover">:hover</Check>
                <Check state="focus">:focus-visible</Check>
              </Cell>
              <Cell label="Radio" className="flex-col !items-start">
                <Check type="radio" name="radio-demo">
                  Not selected
                </Check>
                <Check type="radio" name="radio-demo" defaultChecked>
                  Selected
                </Check>
                <Check type="radio" name="radio-hover" state="hover">
                  :hover
                </Check>
                <Check type="radio" name="radio-focus" state="focus">
                  :focus-visible
                </Check>
              </Cell>
              <Cell label="Switch" className="flex-col !items-start">
                <Switch>Off</Switch>
                <Switch defaultChecked>On</Switch>
                <Switch tone="blue" defaultChecked>
                  On, blue
                </Switch>
                <Switch defaultChecked state="focus">
                  :focus-visible
                </Switch>
              </Cell>
            </DemoCursor>
          </Specimen>
        </Figure>
        <Figure>
          <DemoCursor steps={CHECK_THEMES_DEMO}>
            <ThemeStrip>
              <div className="flex flex-wrap justify-center gap-3">
                <Check defaultChecked>{""}</Check>
                <Check type="radio" defaultChecked>
                  {""}
                </Check>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <Switch>{""}</Switch>
                <Switch defaultChecked>{""}</Switch>
              </div>
            </ThemeStrip>
          </DemoCursor>
        </Figure>
      </Section>
    </>
  )
}
