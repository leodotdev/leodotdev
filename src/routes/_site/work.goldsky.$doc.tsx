import { createFileRoute, notFound } from "@tanstack/react-router"
import { Tab } from "@/components/work/goldsky/chapters"
import { TABS } from "@/components/work/goldsky/docs"

// One tab of /work/goldsky (src/components/work/goldsky/docs.ts).
// Unknown slugs are a 404.
export const Route = createFileRoute("/_site/work/goldsky/$doc")({
  loader: ({ params }) => {
    const doc = TABS.find((d) => d.slug === params.doc)
    if (!doc) throw notFound()
    return { slug: doc.slug, title: doc.title }
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.title ?? "Views"} · Goldsky Explorer · Leo Succar`,
      },
    ],
  }),
  component: Page,
})

function Page() {
  const { slug } = Route.useLoaderData()
  // (Keyed: a tab's figures start afresh, not as the last tab left them.)
  return <Tab key={slug} slug={slug} />
}
