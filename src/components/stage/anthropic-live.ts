import { lazy } from "react"

// The Anthropic.com docs' own parts, for the Stage to show live: each is
// fetched when its segment is first shown, by its topic's slug in the
// docs (src/components/work/anthropic/docs.ts).

type Records = Record<string, () => React.ReactNode>

const from = (load: () => Promise<Records>, slug: string) =>
  lazy(() => load().then((pages) => ({ default: pages[slug] })))

const site = () =>
  import("@/components/work/anthropic/pages/organisms-site").then(
    (m) => m.ORGANISMS_SITE
  )
const content = () =>
  import("@/components/work/anthropic/pages/organisms-content").then(
    (m) => m.ORGANISMS_CONTENT
  )
const article = () =>
  import("@/components/work/anthropic/pages/organisms-article").then(
    (m) => m.ORGANISMS_ARTICLE
  )
const media = () =>
  import("@/components/work/anthropic/pages/organisms-media").then(
    (m) => m.ORGANISMS_MEDIA
  )
const molecules = () =>
  import("@/components/work/anthropic/pages/molecules").then((m) => m.MOLECULES)
const templates = () =>
  import("@/components/work/anthropic/pages/templates").then((m) => m.TEMPLATES)

export const organismSite = (slug: string) => from(site, slug)
export const organismContent = (slug: string) => from(content, slug)
export const organismArticle = (slug: string) => from(article, slug)
export const organismMedia = (slug: string) => from(media, slug)
export const molecule = (slug: string) => from(molecules, slug)
export const template = (slug: string) => from(templates, slug)
