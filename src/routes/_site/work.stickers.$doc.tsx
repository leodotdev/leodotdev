import { createFileRoute, notFound, redirect } from "@tanstack/react-router"
import { Tab } from "@/components/work/stickers/chapters"
import { DESIGN } from "@/components/work/stickers/docs"

// One tab of /work/stickers: a part of the tool (/catalog, /preview,
// /details, /bulk, /upload) or the rounds before the last (/explorations). They
// were the chapters of one Design tab until Leo asked for them as tabs
// (2026-12-02: "instead of design as the 2nd tab in sticker tool, it
// should be the sections: catalog, tray preview, etc"), so the old address,
// /work/stickers/design, goes to the first of the tool's, the catalog. Unknown slugs are a 404.
export const Route = createFileRoute("/_site/work/stickers/$doc")({
  loader: ({ params }) => {
    if (params.doc === "design")
      throw redirect({
        to: "/work/stickers/$doc",
        params: { doc: "catalog" },
        replace: true,
      })
    const doc = DESIGN.find((d) => d.slug === params.doc)
    if (!doc) throw notFound()
    return { slug: doc.slug, title: doc.title }
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.title ?? "Design"} · Stories Sticker Tool · Leo Succar`,
      },
    ],
  }),
  component: Page,
})

function Page() {
  const { slug } = Route.useLoaderData()
  // (Keyed: a tab's working tool starts afresh, not as the last tab left it.)
  return <Tab key={slug} slug={slug} />
}
