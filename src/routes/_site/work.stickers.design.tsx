import { createFileRoute } from "@tanstack/react-router"
import { Chapters } from "@/components/work/stickers/chapters"

// /work/stickers/design: the Design tab, the file's last round as a working
// tool.
export const Route = createFileRoute("/_site/work/stickers/design")({
  component: Chapters,
})
