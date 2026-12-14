import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router"
import { DEFAULT, THEME_COLOR, THEME_SCRIPT, ThemeProvider } from "@/lib/theme"
import { WaveEffects } from "@/components/WaveEffects"
import { ARRIVE_SCRIPT } from "@/lib/wave"
import { Button } from "@/components/ui/button"

import appCss from "../styles.css?url"
// The one Inter file the site's own words need (the same file the stylesheet
// names, so the same address), for the preload below.
import interLatin from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url"
// The 12px text's font, on trial in Paper Mono's place: the file the
// stylesheet names for its regular weight.
import monoLatin from "@fontsource/dm-mono/files/dm-mono-latin-400-normal.woff2?url"

// The tab's and a search result's title: the name people search for, then
// what he does. It was "leo.dev" alone.
const TITLE = "Leo Succar, Designer & Developer"
// The name a pasted link shows in Mail, Messages, and the like (Leo,
// 2026-12-02: it read "Leo SF").
const SHARE_TITLE = "Leo Succar, Designer & Developer"
const DESCRIPTION =
  "Leo Succar is a product designer and developer. Recent work: the Anthropic.com and Claude.com design systems."

export const Route = createRootRoute({
  // The page's own address, for a pasted link's card: it was the home page's
  // on every page.
  head: ({ matches }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: SHARE_TITLE },
      { property: "og:description", content: DESCRIPTION },
      {
        property: "og:url",
        content:
          "https://leo.dev" +
          (matches.at(-1)?.pathname.replace(/(.)\/$/, "$1") ?? "/"),
      },
      { property: "og:site_name", content: "leo.dev" },
      { property: "og:locale", content: "en_US" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: SHARE_TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      // The default theme's color; the theme script and provider keep it on
      // the theme in use.
      { name: "theme-color", content: THEME_COLOR[DEFAULT] },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      // The two fonts every page's first screen is set in are asked for with
      // the page, not once the stylesheet has been read: on a slow
      // connection that was seconds later, and the text was drawn in a
      // stand-in font meanwhile.
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: interLatin,
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: monoLatin,
        crossOrigin: "anonymous",
      },
      {
        rel: "icon",
        href: "/favicon.svg",
        type: "image/svg+xml",
        sizes: "any",
      },
    ],
  }),
  shellComponent: RootDocument,
  component: () => <Outlet />,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    // The server's HTML is in the default theme (dark); the script in the head
    // switches it for a visitor who picked light, before the first paint.
    <html
      lang="en"
      className={DEFAULT === "dark" ? "dark" : undefined}
      style={{ colorScheme: DEFAULT }}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Marks the first page of a visit for its wave (src/lib/wave.ts). */}
        <script dangerouslySetInnerHTML={{ __html: ARRIVE_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        <ThemeProvider>
          {/* #app is what the theme switch's wave covers: body can't be a target */}
          <div id="app" className="overflow-x-clip bg-background">
            {/* The page: a 960px column with no lines down its sides (Leo,
                2026-11-19, "let's try": it had a border on each side from
                961px). */}
            <div className="site-frame mx-auto min-h-screen max-w-[960px] bg-background">
              {children}
            </div>
          </div>
          <WaveEffects />
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  )
}

function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 px-6 text-center">
      <h1 className="font-semibold">404</h1>
      <p className="text-muted-foreground">This page could not be found.</p>
      <Button variant="pill" className="mt-4" render={<Link to="/" />}>
        Back to home
      </Button>
    </main>
  )
}
