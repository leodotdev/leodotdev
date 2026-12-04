import { Outlet, createFileRoute } from "@tanstack/react-router"
import { BackToTop } from "@/components/BackToTop"
import { Toaster } from "@/components/ui/toast"
import { WaveFxPicker } from "@/components/WaveFxPicker"

// Pathless layout for the site's pages (the Next app's `(site)` group), with
// the back-to-top button every long page gets, and the toasts that say what
// a switch just did.
export const Route = createFileRoute("/_site")({
  component: () => (
    <Toaster>
      <Outlet />
      <BackToTop />
      {/* TEMPORARY: the wave's looks, for Leo to pick one (dev only). */}
      {import.meta.env.DEV && <WaveFxPicker />}
    </Toaster>
  ),
})
