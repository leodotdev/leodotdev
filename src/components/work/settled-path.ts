import { useRouterState } from "@tanstack/react-router"

/**
 * The address of the page that is on screen: the one the router has
 * finished going to, not the one it is on its way to. A work project's
 * layout shapes its bar by it (which tab is open, whether the chapters and
 * the theme dots show).
 *
 * `useLocation` gives the address being gone to from the moment a link is
 * pressed. On a slow connection the next page is seconds away then, and the
 * bar had already changed for it: leaving a tab for the work list took the
 * chapter row out of the bar, and the page still on screen jumped up by its
 * height while the list loaded. (A tab still shows as current the moment it
 * is pressed: that is the link's own doing.)
 */
export const useSettledPath = () =>
  useRouterState({
    select: (state) => (state.resolvedLocation ?? state.location).pathname,
  })
