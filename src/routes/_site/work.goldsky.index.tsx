import { createFileRoute } from "@tanstack/react-router"
import { Overview } from "@/components/work/goldsky/chapters"

// /work/goldsky: the overview, the demo over the tabs' chapters.
export const Route = createFileRoute("/_site/work/goldsky/")({
  component: Overview,
})
