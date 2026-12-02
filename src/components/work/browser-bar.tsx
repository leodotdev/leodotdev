import {
  TbChevronLeft,
  TbChevronRight,
  TbLayoutSidebar,
  TbLock,
  TbPlus,
  TbShare2,
  TbSquares,
} from "react-icons/tb"

/**
 * A browser's bar, after Safari's, for a figure that shows a page or an app
 * in its window (Leo, 2026-12-02: "id like a lot of figures and previews to
 * show the minimal safari looking browser chrome we made… lets try it on
 * the sticker tools project first"): the window's lights, the sidebar and
 * the arrows, the address in the middle, and share, new tab, and tabs at
 * the end. It is the bar of /work/plasmic's stage (`SafariBar` in
 * plasmic/stage.tsx, which keeps its own copy), 52px tall at the page's own
 * size, styled by the same classes (`.pl-safari` in src/plasmic.css): a
 * box that holds it sets the bar's four colors (`--pl-bar`, `--pl-bar-fg`,
 * `--pl-bar-field`, `--pl-bar-line`). The Sticker Tool's figures have it,
 * and every figure of the two design systems that shows a whole page (a
 * `Resizable` that is `bleed`: templates, the navigation, heroes, and the
 * rest), all by the figures' menu's Browser chrome row.
 */
export function BrowserBar({ url }: { url: string }) {
  return (
    // (Its own container: in a figure that narrows, the address field
    // gives way and the buttons at the end go, as a narrow window's do.)
    <div aria-hidden className="pl-safari-box">
      <div className="pl-safari">
        <span className="pl-lights">
          <i />
          <i />
          <i />
        </span>
        <TbLayoutSidebar className="pl-safari-icon" data-extra />
        <TbChevronLeft className="pl-safari-icon" />
        <TbChevronRight className="pl-safari-icon pl-faded" />
        <span className="pl-safari-url">
          <TbLock />
          <span>{url}</span>
        </span>
        <TbShare2 className="pl-safari-icon" data-extra />
        <TbPlus className="pl-safari-icon" data-extra />
        <TbSquares className="pl-safari-icon" data-extra />
      </div>
    </div>
  )
}

/** The bar's height where it is laid out, before its figure is scaled. */
export const BROWSER_BAR = 52
