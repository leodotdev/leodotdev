import { createFileRoute } from "@tanstack/react-router"
import { Overview } from "@/components/work/internal/chapters"

// /work/internal: the overview, the views' strip over the tabs' chapters.
export const Route = createFileRoute("/_site/work/internal/")({
  component: Overview,
})
