// Ask the production build for each kind of page and refuse a build that
// cannot serve them. `pnpm verify` typechecks, lints, and builds, none of
// which runs a loader or renders a page on the server: a page that throws
// there used to pass and ship.
// Usage: node scripts/smoke.ts   (after `pnpm build`)
import { spawn } from "node:child_process"

const PORT = 4317
const ORIGIN = `http://localhost:${PORT}`

// A page, the status it answers with, and words its HTML must hold.
const PAGES: Array<[path: string, status: number, has: Array<string>]> = [
  ["/", 200, ["stg-side", "Recent Work", "Experience"]],
  ["/work", 200, ["stg-side"]],
  ["/work/claude", 200, ["Claude.com"]],
  ["/work/claude/atoms", 200, ["Atoms"]],
  ["/work/anthropic", 200, ["Anthropic.com"]],
  ["/work/anthropic/organisms", 200, ["Organisms"]],
  ["/work/stickers", 200, ["Sticker Tool"]],
  ["/work/stickers/catalog", 200, ["Catalog"]],
  ["/work/plasmic", 200, ["Plasmic"]],
  ["/work/plasmic/2021", 200, ["2021"]],
  ["/work/amo", 200, ["Contacts"]],
  ["/work/internal", 200, ["Internal.io"]],
  ["/work/marks", 200, ["mk-"]],
  ["/work/goldsky", 200, ["Goldsky"]],
  ["/work/powersearch", 200, ["PowerSearch"]],
  ["/work/claude-thread", 200, ["im-"]],
  ["/resume", 200, ["Leo Succar"]],
  ["/robots.txt", 200, ["Sitemap"]],
  ["/sitemap.xml", 200, ["https://leo.dev/"]],
  ["/no-such-page", 404, ["404"]],
]

// Vite itself, in a process group of its own: it starts workerd under it,
// and stopping only the top of that left the rest running with this
// script's pipes open, so the script never ended.
const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "preview",
    "--port",
    String(PORT),
    "--strictPort",
  ],
  { stdio: ["ignore", "pipe", "pipe"], detached: true }
)
const stop = () => {
  try {
    if (server.pid) process.kill(-server.pid)
  } catch {
    // (Already gone.)
  }
}
let log = ""
server.stdout.on("data", (d) => (log += d))
server.stderr.on("data", (d) => (log += d))

async function up() {
  for (let i = 0; i < 120; i++) {
    if (server.exitCode !== null) throw new Error("the preview server quit")
    try {
      await fetch(ORIGIN + "/favicon.svg", {
        signal: AbortSignal.timeout(2000),
      })
      return
    } catch {
      await new Promise((r) => setTimeout(r, 250))
    }
  }
  throw new Error("the preview server did not start in 30s")
}

const failed: Array<string> = []
try {
  await up()
  for (const [path, status, has] of PAGES) {
    try {
      const ask = () =>
        fetch(ORIGIN + path, {
          redirect: "manual",
          signal: AbortSignal.timeout(30000),
        })
      // Once more for a connection the server dropped between pages.
      const res = await ask().catch(() => ask())
      const body = await res.text()
      if (res.status !== status)
        failed.push(`${path}: ${res.status}, expected ${status}`)
      else
        for (const word of has)
          if (!body.includes(word)) failed.push(`${path}: no "${word}"`)
    } catch (e) {
      failed.push(`${path}: ${e instanceof Error ? e.message : String(e)}`)
    }
  }
} catch (e) {
  failed.push(e instanceof Error ? e.message : String(e))
} finally {
  stop()
}

if (failed.length) {
  console.error("smoke: failed\n  " + failed.join("\n  "))
  if (log) console.error("\npreview server output:\n" + log.slice(-4000))
  process.exit(1)
}
console.log(`smoke: ok (${PAGES.length} pages)`)
process.exit(0)
