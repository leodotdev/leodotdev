import { Menu } from "@base-ui/react/menu"
import { TbAdjustmentsHorizontal, TbCheck, TbChevronDown } from "react-icons/tb"
import {
  setFigurePref,
  useFigurePrefs,
} from "@/components/work/claude/figure-prefs"
import { setSpacing, useSpacing } from "@/components/work/claude/spacing"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { notify } from "@/components/ui/toast"
import { keepPlace } from "@/lib/keep-place"

/**
 * The figures' settings, at the end of the docs' bar (Leo, 2026-11-29: "put
 * the spacing view mode into a gear or settings dropdown"). Its menu is the
 * site's own (the Contact menu's), with a switch a row: the guided tour and
 * the annotations, both on to start with (figure-prefs.ts), and the spacing
 * view, off to start with, which used to be a dot of its own beside the
 * theme dots. The menu stays
 * open while its rows are switched, and each switch says what it did in a
 * toast, as the dot did.
 *
 * `spacing={false}` leaves the spacing view out, for a project whose
 * figures it does not cover (/work/amo's phones).
 */
export function FigureSettings({
  spacing = true,
  browser = false,
  scale = false,
}: {
  spacing?: boolean
  /** A row for the browser's bar over a figure (`chrome` in figure-prefs.ts). */
  browser?: boolean
  /** A row for drawing the figures at their full size (`full`). */
  scale?: boolean
}) {
  const { guided, notes, chrome, full } = useFigurePrefs()
  const spaced = useSpacing()
  const row = (label: string, checked: boolean, set: (on: boolean) => void) => (
    <DropdownMenuCheckboxItem
      checked={checked}
      onCheckedChange={(on) => {
        // What is being read stays put while the figures change size.
        keepPlace(() => set(on))
        notify(`${label} turned ${on ? "on" : "off"}`)
      }}
      className="cursor-pointer pr-4 whitespace-nowrap"
    >
      <span className="absolute left-2 grid h-4 w-4 place-items-center">
        <Menu.CheckboxItemIndicator>
          <TbCheck className="h-4 w-4" />
        </Menu.CheckboxItemIndicator>
      </span>
      {label}
    </DropdownMenuCheckboxItem>
  )
  return (
    // Not modal: the page scrolls with the menu open, and the menu is placed
    // in the window, as the bar it hangs from is once it is stuck. (Placed
    // on the page, it opened a long way under its button for Leo.)
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Figure settings"
            data-wave-manual
            data-wave-hover="off"
            // Sliders, for what the figures show, and a chevron to say it
            // opens (Leo, 2026-11-29: "a different settings icon, and also
            // add a down chevron for affordance"; it was a gear alone). The
            // same 20px mark as the dots beside it, with room round it to
            // press.
            className="relative flex h-5 shrink-0 cursor-pointer items-center gap-0.5 text-muted-foreground before:absolute before:-inset-2.5 before:content-[''] hover:text-foreground data-[popup-open]:text-foreground"
          />
        }
      >
        <TbAdjustmentsHorizontal className="h-5 w-5" />
        <TbChevronDown className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} positionMethod="fixed">
        {row("Guided tours", guided, (on) => setFigurePref("guided", on))}
        {row("Annotations", notes, (on) => setFigurePref("notes", on))}
        {spacing && row("Spacing view", spaced, setSpacing)}
        {browser &&
          row("Browser chrome", chrome, (on) => setFigurePref("chrome", on))}
        {scale && row("Full size", full, (on) => setFigurePref("full", on))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
