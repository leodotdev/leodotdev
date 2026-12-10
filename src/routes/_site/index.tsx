import { createFileRoute } from "@tanstack/react-router"
import { StagePage } from "@/components/stage/page"
import { getHomePage } from "@/server/content"

// The home page at leo.dev/: the Stage page, the lists in a column and the
// Stage playing the picked project beside it (Leo, 2026-12-10: "make /stage
// the index /"). For a day it was that page's column alone.
export const Route = createFileRoute("/_site/")({
  loader: () => getHomePage(),
  component: Home,
})

function Home() {
  return <StagePage {...Route.useLoaderData()} />
}
