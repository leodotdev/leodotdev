// Print public/resume.html to the PDF the site's Download button serves,
// so the two never drift apart. Runs as part of `pnpm verify` and
// `pnpm run deploy`; `pnpm resume:pdf` runs it alone.
//
// The PDF is only printed again when the page has changed: Chrome stamps
// each print with the time, so printing every run would dirty the tree.
// The page's hash is kept beside this script for that.
//
// Needs Chrome (or Chromium) on this machine; CHROME_PATH names another.
// Usage: node scripts/resume-pdf.ts [--force]
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

const SOURCE = resolve("public/resume.html")
const PDF = resolve("public/Leo-Succar-Resume.pdf")
const HASH = resolve("scripts/resume-pdf.hash")

const CHROMES = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
]

function fail(message: string): never {
  console.error(`resume-pdf: ${message}`)
  process.exit(1)
}

const hash = createHash("sha256").update(readFileSync(SOURCE)).digest("hex")
const last = existsSync(HASH) ? readFileSync(HASH, "utf8").trim() : ""
if (!process.argv.includes("--force") && existsSync(PDF) && last === hash) {
  console.log("resume-pdf: up to date")
  process.exit(0)
}

const chrome = CHROMES.find((p) => p && existsSync(p))
if (!chrome)
  fail("no Chrome found; install it or set CHROME_PATH to a Chromium browser")

try {
  execFileSync(
    chrome,
    [
      "--headless",
      "--disable-gpu",
      "--no-pdf-header-footer",
      "--virtual-time-budget=8000",
      `--print-to-pdf=${PDF}`,
      pathToFileURL(SOURCE).href,
    ],
    { stdio: "ignore", timeout: 60_000 }
  )
} catch (error) {
  fail(`Chrome could not print the page (${String(error)})`)
}

// The résumé is one Letter page. A line too many makes a second, which
// must not ship: count the page objects Chrome wrote.
const pages = (readFileSync(PDF, "latin1").match(/\/Type\s*\/Page\b/g) ?? [])
  .length
if (pages !== 1)
  fail(`the résumé printed as ${pages} pages, not 1; shorten it and run again`)

writeFileSync(HASH, `${hash}\n`)
console.log("resume-pdf: printed public/Leo-Succar-Resume.pdf (1 page)")
