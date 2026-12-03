import { createFileRoute, notFound } from "@tanstack/react-router"
import { Tab } from "@/components/work/internal/chapters"
import { TABS } from "@/components/work/internal/docs"

// One tab of /work/internal: /views, /system, or /explorations
// (src/components/work/internal/docs.ts). Unknown slugs are a 404.
export const Route = createFileRoute("/_site/work/internal/$doc")({
  loader: ({ params }) => {
    const doc = TABS.find((d) => d.slug === params.doc)
    if (!doc) throw notFound()
    return { slug: doc.slug, title: doc.title }
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.title ?? "Views"} · Internal.io · Leo Succar`,
      },
    ],
  }),
  component: Page,
})

function Page() {
  const { slug } = Route.useLoaderData()
  // (Keyed: a tab's working apps start afresh, not as the last tab left them.)
  return <Tab key={slug} slug={slug} />
}
