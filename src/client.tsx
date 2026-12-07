// Client entry: TanStack Start's default, plus a development-only log of the
// component stack for recoverable errors (hydration mismatches), which React
// otherwise reports without saying which component diverged.
import { StrictMode, startTransition } from "react"
import { hydrateRoot } from "react-dom/client"
import { StartClient } from "@tanstack/react-start/client"
import { arriving, loadWave } from "@/lib/wave"

// A page marked for the first visit's wave (src/lib/wave.ts) starts fetching
// the wave now, while the app starts, not once it is running: the page waits
// out of sight for that wave.
if (arriving()) void loadWave()

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
    import.meta.env.DEV
      ? {
          onRecoverableError: (error, info) => {
            console.error("[recoverable]", error, info.componentStack)
          },
        }
      : undefined
  )
})
