import { Menu } from "@base-ui/react/menu"
import { TbCheck, TbSettings } from "react-icons/tb"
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

/**
 * The figures' settings, a gear at the end of the docs' bar (Leo,
 * 2026-11-29: "put the spacing view mode into a gear or settings dropdown
 * with the option to turn off annotations and demo cursors"). Its menu is
 * the site's own (the Contact menu's), with a switch a row: the annotations
 * and the demo cursors, both on to start with (figure-prefs.ts), and the
 * spacing view, off to start with, which used to be a dot of its own beside
 * the theme dots. The menu stays open while its rows are switched, and each
 * switch says what it did in a toast, as the dot did.
 *
 * With the cursors off and the annotations on, a figure's notes all show
 * while it is on screen, as they do under reduced motion.
 *
 * `spacing={false}` leaves the spacing view out, for a project whose
 * figures it does not cover (/work/amo's phones).
 */
export function FigureSettings({ spacing = true }: { spacing?: boolean }) {
  const { cursors, notes } = useFigurePrefs()
  const spaced = useSpacing()
  const row = (label: string, checked: boolean, set: (on: boolean) => void) => (
    <DropdownMenuCheckboxItem
      checked={checked}
      onCheckedChange={(on) => {
        set(on)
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
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Figure settings"
            data-wave-manual
            data-wave-hover="off"
            // The same 20px mark with a 40px hit area as the switches in
            // the page's header.
            className="relative grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground before:absolute before:-inset-2.5 before:content-[''] hover:text-foreground data-[popup-open]:text-foreground"
          />
        }
      >
        <TbSettings className="h-5 w-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={12}>
        {row("Annotations", notes, (on) => setFigurePref("notes", on))}
        {row("Demo cursors", cursors, (on) => setFigurePref("cursors", on))}
        {spacing && row("Spacing view", spaced, setSpacing)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
