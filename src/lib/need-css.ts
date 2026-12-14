/**
 * A stylesheet that only one project's pages use (its route links it in
 * its `head`, after the site's own). Going to such a page from another one,
 * the link arrives with the page, and the page would be drawn once without
 * it: so the route's `beforeLoad` waits here for the file first, and the
 * link then finds it already fetched. On the server, and where the sheet is
 * on the page already, there is nothing to wait for.
 */
const asked = new Map<string, Promise<void>>()

export function needCss(...hrefs: Array<string>): Promise<void> | void {
  if (typeof document === "undefined") return
  const waits = hrefs
    .filter(
      (href) =>
        !document.querySelector(`link[rel="stylesheet"][href="${href}"]`)
    )
    .map((href) => {
      let wait = asked.get(href)
      if (!wait) {
        wait = new Promise<void>((done) => {
          const link = document.createElement("link")
          link.rel = "preload"
          link.as = "style"
          link.href = href
          // (A sheet that cannot be fetched must not hold the page back.)
          link.onload = link.onerror = () => done()
          setTimeout(done, 3000)
          document.head.appendChild(link)
        })
        asked.set(href, wait)
      }
      return wait
    })
  if (waits.length) return Promise.all(waits).then(() => {})
}
