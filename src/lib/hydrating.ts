import { useSyncExternalStore } from "react"

const never = () => () => {}

/**
 * Whether this render is React taking over the server's HTML. A component's
 * first state must then be what the server drew, whatever the browser says:
 * React does not patch an attribute that differs, so a state the page does
 * not show stays wrong for good. (Parts of a page are taken over late, after
 * effects elsewhere have run: a wave may already be playing by then.) A
 * component mounted in the browser later gets false.
 */
export const useHydrating = () =>
  useSyncExternalStore(
    never,
    () => false,
    () => true
  )
