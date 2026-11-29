import { Fragment, useState } from "react"
import { TbSearch } from "react-icons/tb"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import {
  Cell,
  Section,
  Specimen,
  ThemeStrip,
} from "@/components/work/claude/ui"
import {
  Checkbox,
  Radio,
  Select,
  Slider,
  TextInput,
} from "@/components/work/anthropic/specimens"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import type {
  FieldSize,
  InputSize,
} from "@/components/work/anthropic/specimens"

// The field atoms: Radio and Checkbox (chapter "selection"), Text Input and
// Select (chapter "inputs"), and the Slider, each as the file's Atoms page
// has them.

const SIZES: Array<FieldSize> = ["small", "medium", "large"]
const STATES = [
  ["Default", undefined],
  ["Hover", "hover"],
  ["Focus", "focus"],
  ["Disabled", undefined],
] as const

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const muted = { color: "var(--ads-fg-3)" }

// The live column of each selection grid: the cursor presses each control
// and presses it back, so it ends as its label says. On its way it points
// at a drawn state (a cell of the grid, counted from the grid's first: the
// Small row's are its 7th to 10th children, the Medium row's its 12th to
// 15th). The notes are the file's: each component's properties, and the
// designers' notes on its "Interactive States" board.
const RADIO_DEMO: Array<DemoStep> = [
  {
    on: '[data-live] input[name="radio-small"]',
    nth: 1,
    click: true,
    note: {
      kind: "concept",
      title: "Radio button",
      on: ":scope > :nth-child(7)",
      text: "I built the form controls as one family: label, size, selected, and state, the same on each.",
    },
  },
  { on: '[data-live] input[name="radio-small"]', nth: 0, click: true },
  {
    on: ":scope > :nth-child(8)",
    idle: true,
    at: [0.5, 0.5],
    rest: 400,
    note: {
      kind: "direction",
      title: "Hover",
      text: "On hover the stroke and fill shift a step, lighter or darker by theme. Choosing those steps was my job.",
    },
  },
  { on: '[data-live] input[name="radio-medium"]', nth: 1, click: true },
  { on: '[data-live] input[name="radio-medium"]', nth: 0, click: true },
  {
    on: ":scope > :nth-child(14)",
    idle: true,
    at: [0.5, 0.5],
    rest: 400,
    note: {
      kind: "concept",
      title: "Focus",
      text: "A ring set a little off the control, so someone on a keyboard can see where they are on any theme.",
    },
  },
  { on: '[data-live] input[name="radio-large"]', nth: 1, click: true },
  { on: '[data-live] input[name="radio-large"]', nth: 0, click: true },
]

const box = "[data-live] .ads-checkbox input"
const CHECK_DEMO: Array<DemoStep> = [
  {
    on: box,
    nth: 0,
    click: true,
    note: {
      kind: "concept",
      title: "Selected",
      on: ":scope > :nth-child(7)",
      text: "Unselected, selected, and indeterminate. I checked each against every theme’s background for contrast.",
    },
  },
  { on: box, nth: 0, click: true, rest: 300 },
  {
    on: ":scope > :nth-child(8)",
    idle: true,
    at: [0.5, 0.5],
    rest: 400,
    note: {
      kind: "concept",
      title: "Hover",
      text: "The radio’s hover rule again. One heuristic across the controls is easier to learn and to build.",
    },
  },
  { on: box, nth: 4, click: true },
  { on: box, nth: 4, click: true, rest: 300 },
  { on: box, nth: 8, click: true },
  { on: box, nth: 8, click: true, rest: 300 },
]

/**
 * A selection control in every size and state: the sizes down, each with
 * its values, and the states across. The first column is live.
 */
function SelectionGrid({ kind }: { kind: "radio" | "checkbox" }) {
  const values =
    kind === "radio"
      ? (["Off", "On"] as const)
      : (["Off", "On", "Indeterminate"] as const)
  return (
    <Specimen figure className="max-lg:overflow-x-auto">
      <DemoCursor
        steps={kind === "radio" ? RADIO_DEMO : CHECK_DEMO}
        className="grid w-max min-w-full grid-cols-[auto_repeat(4,auto)] items-start justify-center gap-x-12 gap-y-4 p-6 md:p-8"
      >
        <div />
        {STATES.map(([name]) => (
          <div key={name} className="ads-caption" style={muted}>
            {name}
          </div>
        ))}
        {SIZES.map((size) => (
          <Fragment key={size}>
            <div className="ads-caption pt-1" style={muted}>
              {cap(size)}
            </div>
            {STATES.map(([name, state], col) => (
              <div
                key={name}
                data-live={col === 0 ? "" : undefined}
                className="flex flex-col items-start gap-3"
              >
                {values.map((value) => {
                  const common = {
                    size,
                    state,
                    disabled: name === "Disabled",
                    tabIndex: col === 0 ? undefined : -1,
                  }
                  return kind === "radio" ? (
                    <Radio
                      key={value}
                      {...common}
                      name={`radio-${size}${col === 0 ? "" : `-${col}`}`}
                      defaultChecked={value === "On"}
                    >
                      Label
                    </Radio>
                  ) : (
                    <Checkbox
                      key={value}
                      {...common}
                      defaultChecked={value === "On"}
                      indeterminate={value === "Indeterminate"}
                    >
                      Label
                    </Checkbox>
                  )
                })}
              </div>
            ))}
          </Fragment>
        ))}
      </DemoCursor>
    </Specimen>
  )
}

export function SelectionDoc() {
  return (
    <>
      <Section
        title="Radio"
        caption="Small, Medium, and Large, selected or not, at rest, hovered, focused, or disabled: 24 variants. The colors are the theme’s selection tokens."
      >
        <SelectionGrid kind="radio" />
      </Section>
      <Section
        title="Checkbox"
        caption="The same sizes and states, with a third value, Indeterminate: 36 variants."
      >
        <SelectionGrid kind="checkbox" />
        <ThemeStrip figure>
          <div className="flex flex-col items-start gap-2">
            <Radio size="small" defaultChecked tabIndex={-1}>
              Label
            </Radio>
            <Checkbox size="small" defaultChecked tabIndex={-1}>
              Label
            </Checkbox>
            <Checkbox size="small" tabIndex={-1}>
              Label
            </Checkbox>
          </div>
        </ThemeStrip>
      </Section>
    </>
  )
}

const INPUT_SIZES: Array<InputSize> = ["small", "medium", "large", "larger"]

// The cursor writes in the live field of each size, then points at two of
// the drawn states (cells of the grid, counted from its first: the Hover
// row's Small field is its 12th child, the Filled row's its 22nd). The
// notes are the designers' own, from the file's Text Input board.
const INPUT_DEMO: Array<DemoStep> = [
  {
    on: "[data-live] .ads-input",
    nth: 0,
    type: "Input value",
    note: {
      kind: "concept",
      title: "Focus",
      text: "The ring goes on the whole field, not on the text. I held focus to one treatment across the system.",
    },
  },
  { on: "[data-live] .ads-input", nth: 1, type: "Input value" },
  { on: "[data-live] .ads-input", nth: 2, type: "Input value" },
  { on: "[data-live] .ads-input", nth: 3, type: "Input value", rest: 800 },
  {
    on: ":scope > :nth-child(12)",
    idle: true,
    at: [0.5, 0.5],
    rest: 400,
    note: {
      kind: "direction",
      title: "Hover",
      text: "On hover the border takes the primary color. I picked which border each state gets, theme by theme.",
    },
  },
  {
    on: ":scope > :nth-child(22)",
    idle: true,
    at: [0.5, 0.5],
    rest: 400,
    note: {
      kind: "direction",
      title: "Filled",
      text: "Typed text takes the primary color, so it reads stronger than the placeholder. A contrast decision.",
    },
  },
]

// The two fields with their other parts. The notes are the file's: the Text
// Field component's description, and the designers' note on its error.
const PARTS_DEMO: Array<DemoStep> = [
  {
    on: ".ads-input",
    nth: 0,
    type: "Claude for Education",
    note: {
      kind: "concept",
      title: "Toggles",
      on: ":scope > :nth-child(1)",
      text: "Label, help text, message, and icons switch on and off. On auto layout the field closes up around what is left.",
    },
  },
  {
    on: ".ads-input",
    nth: 1,
    type: "hello@",
    rest: 900,
    note: {
      kind: "concept",
      title: "Error",
      on: ":scope > :nth-child(2)",
      text: "The border turns red and a message appears, so the error does not rest on color alone.",
    },
  },
]

const FIELD_STATES = [
  ["Default", {}],
  ["Hover", { state: "hover" }],
  ["Focus", { state: "focus" }],
  ["Filled", { defaultValue: "Input value" }],
  ["Error", { defaultValue: "Input value", error: true }],
  ["Disabled", { disabled: true }],
] as const

/** The file's Text Input board: the four sizes across, the six states down. */
function InputGrid() {
  return (
    <Specimen figure className="max-lg:overflow-x-auto">
      <DemoCursor
        steps={INPUT_DEMO}
        className="grid w-max min-w-full grid-cols-[auto_repeat(4,13.5rem)] items-end justify-center gap-x-6 gap-y-6 p-6 md:p-8"
      >
        <div />
        {INPUT_SIZES.map((size) => (
          <div key={size} className="ads-caption" style={muted}>
            {cap(size)}
          </div>
        ))}
        {FIELD_STATES.map(([name, props], row) => (
          <Fragment key={name}>
            <div className="ads-caption self-end pb-2" style={muted}>
              {name}
            </div>
            {INPUT_SIZES.map((size) => (
              <div key={size} data-live={row === 0 ? "" : undefined}>
                <TextInput
                  size={size}
                  {...props}
                  readOnly={row > 0 && name !== "Disabled" ? true : undefined}
                  tabIndex={row > 0 ? -1 : undefined}
                />
              </div>
            ))}
          </Fragment>
        ))}
      </DemoCursor>
    </Specimen>
  )
}

/** The text field with its other parts shown: help text, icons, a message. */
function InputParts() {
  return (
    <Specimen figure>
      <DemoCursor
        steps={PARTS_DEMO}
        className="grid justify-center gap-x-10 gap-y-6 p-6 sm:grid-cols-[repeat(2,20rem)] md:p-8"
      >
        <TextInput
          label="Search"
          help="Help text"
          leading={<TbSearch aria-hidden />}
        />
        <TextInput
          label="Email"
          required
          error
          message="Message"
          placeholder="Input value"
        />
      </DemoCursor>
    </Specimen>
  )
}

const OPTIONS = ["Value", "Option two", "Option three", "Option four"]

// The cursor opens the live select, picks a choice, and opens it again. Its
// notes are the Dropdown component's description in the file.
const SELECT_DEMO: Array<DemoStep> = [
  {
    on: "[data-live] .ads-select",
    click: "open",
    rest: 900,
    note: {
      kind: "concept",
      title: "Caret",
      text: "The caret is always there and flips when the menu opens. A small signal I kept the same everywhere.",
    },
  },
  { on: "[data-live] [role='option']", nth: 2, click: true, rest: 1200 },
  {
    on: "[data-live] .ads-select",
    click: "open",
    rest: 900,
    note: {
      kind: "concept",
      title: "Menu",
      on: "[data-live] .ads-select-list",
      text: "The file has the trigger only, its menu “to follow.” As third designer I worked in a system still being built.",
    },
  },
  { on: "[data-live] [role='option']", nth: 0, click: true, rest: 1200 },
]

const SELECT_STATES = [
  ["Hover", { state: "hover" }],
  ["Focus", { state: "focus" }],
  ["Filled", { defaultValue: "Value" }],
  ["Error", { defaultValue: "Value", error: true }],
  ["Disabled", { disabled: true }],
] as const

/** The select's states, the first one live (its own state is Default or Open). */
function SelectStates() {
  const [value, setValue] = useState<string | null>(null)
  return (
    <Specimen figure className="max-lg:overflow-x-auto">
      <DemoCursor
        steps={SELECT_DEMO}
        className="grid w-max min-w-full grid-cols-[repeat(3,16rem)] justify-center gap-x-8 gap-y-6 p-6 md:p-8"
      >
        <div data-live>
          <Cell label="Default & Open">
            <Select options={OPTIONS} value={value} onValueChange={setValue} />
          </Cell>
        </div>
        {SELECT_STATES.map(([name, props]) => (
          <Cell key={name} label={name}>
            <Select options={OPTIONS} {...props} />
          </Cell>
        ))}
      </DemoCursor>
    </Specimen>
  )
}

export function InputsDoc() {
  return (
    <>
      <Section
        title="Text Input"
        caption="“A data entry component combining input fields with optional icons and action buttons to capture user information.” Four sizes in six states."
      >
        <InputGrid />
        <InputParts />
      </Section>
      <Section
        title="Select"
        caption="The same field with a caret, in the same sizes and states, and one more: Open, where the caret turns up."
      >
        <SelectStates />
      </Section>
    </>
  )
}

// The cursor drags the single knob and the range's two. Its note is the
// component's properties in the file.
const SLIDER_DEMO: Array<DemoStep> = [
  {
    on: "[role='slider']",
    nth: 1,
    drag: 85,
    note: {
      kind: "direction",
      title: "Slider",
      text: "One variant, in two sizes. I set its track and thumb colors for each theme and tested their contrast.",
    },
  },
  { on: "[role='slider']", nth: 1, drag: 40 },
  { on: "[role='slider']", nth: 5, drag: 10 },
  { on: "[role='slider']", nth: 6, drag: 90 },
  { on: "[role='slider']", nth: 5, drag: 25 },
  { on: "[role='slider']", nth: 6, drag: 75, rest: 600 },
]

const SLIDER_TYPES = [
  ["Single", 60],
  ["Range Middle", [25, 75]],
  ["Range Start", [0, 50]],
] as const

export function SliderDoc() {
  return (
    <Section caption="A tertiary pill in three sizes, holding one value or a range: Single, Range Middle, and Range Start.">
      <Specimen figure className="max-lg:overflow-x-auto">
        <DemoCursor
          steps={SLIDER_DEMO}
          className="grid w-max min-w-full grid-cols-[auto_repeat(3,auto)] items-center justify-center gap-x-12 gap-y-8 p-6 md:p-8"
        >
          <div />
          {SIZES.map((size) => (
            <div key={size} className="ads-caption" style={muted}>
              {cap(size)}
            </div>
          ))}
          {SLIDER_TYPES.map(([name, value]) => (
            <Fragment key={name}>
              <div className="ads-caption" style={muted}>
                {name}
              </div>
              {SIZES.map((size) => (
                <Slider
                  key={size}
                  size={size}
                  defaultValue={
                    typeof value === "number" ? value : [value[0], value[1]]
                  }
                />
              ))}
            </Fragment>
          ))}
        </DemoCursor>
      </Specimen>
    </Section>
  )
}
