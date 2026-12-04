import { createFileRoute } from "@tanstack/react-router"
import { Overview } from "@/components/work/powersearch/chapters"

// /work/powersearch: the overview, the demo over the tabs' chapters.
export const Route = createFileRoute("/_site/work/powersearch/")({
  component: Overview,
})
