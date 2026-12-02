import { createFileRoute } from "@tanstack/react-router"
import { Overview } from "@/components/work/stickers/chapters"

// /work/stickers: the overview, the audit strip over the Design tab's
// chapters.
export const Route = createFileRoute("/_site/work/stickers/")({
  component: Overview,
})
