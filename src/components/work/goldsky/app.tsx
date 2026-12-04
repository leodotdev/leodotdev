import { useEffect, useMemo, useRef, useState } from "react"
import {
  TbArrowBigDownLinesFilled,
  TbArrowsLeftRight,
  TbBuildingBroadcastTowerFilled,
  TbChevronDown,
  TbClockFilled,
  TbCopy,
  TbDiamondsFilled,
  TbFolderFilled,
  TbGaugeFilled,
  TbGlobeFilled,
  TbKeyframesFilled,
  TbLayoutGridFilled,
  TbNetwork,
  TbSearch,
  TbVersionsFilled,
  TbX,
  TbZoomMoneyFilled,
} from "react-icons/tb"
import { BrowserBar } from "@/components/work/browser-bar"
import {
  KNOWN,
  LISTS,
  NETWORK,
  PROFILE,
  TOKENS,
  TXNS,
  VITALIK,
} from "@/components/work/goldsky/data"
import type { Address } from "@/components/work/goldsky/data"
import { useScrollThumb } from "@/components/work/scroll-thumb"

// /work/goldsky's working copy (styles: `.gs-*` in src/goldsky.css): the
// Goldsky Explorer as the Figma file draws it (file `2KjybjwaR8j4HttUiRl5Ct`),
// 1440 wide under the site's own navigation, in light and in dark. Two
// views, as the file has them: Explore, whose field is already focused when
// the page opens, with recent and suggested addresses and the network's
// metrics under it; and an address's page. Typing into the field shows the
// partial results Leo's wireframes call for: the addresses and names that
// match, the match highlighted, and the strongest one's metrics already
// showing. The icons are Tabler's, as the file's are; the components are
// Radix Themes', as his file used a community library of them, and the
// metric card is his own.
//
// What the file leaves undrawn is worked out: Best, Top, and Rising (see
// data.ts), the Portfolio and Activity tabs (the page's own two tables,
// each on its own), and the page of an address other than vitalik.eth's,
// which shows only what is known of it.

export type GsTheme = "light" | "dark"

export type Start = {
  view?: "explore" | "address"
  address?: string
  tab?: "Overview" | "Portfolio" | "Activity"
  /** The dropdown open, as the Explore page lands (the file's focus state). */
  open?: boolean
  query?: string
}

const short = (address: string, keep = 12) =>
  address.length > keep + 1 ? `${address.slice(0, keep)}…` : address

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

/** What was typed, highlighted where it matches (the wireframes' "highlight match"). */
function Hi({ text, q }: { text: string; q: string }) {
  const at = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  )
}

// ── The metric card: the one component Leo made for the exercise ─────────

function Metric({
  icon,
  label,
  value,
  tone,
  chart,
}: {
  icon: React.ReactNode
  label: string
  value: string
  tone: string
  chart?: React.ReactNode
}) {
  return (
    <div className="gs-metric" data-gs-metric={label}>
      <span className="gs-metric-label" style={{ color: tone }}>
        {icon}
        {label}
      </span>
      <span className="gs-metric-value">{value}</span>
      {chart}
    </div>
  )
}

// The three charts, drawn as the file draws them: a week of bars with the
// last one in blue, the price's line over a fade, and the cap's curve to a
// point.
const Bars = () => (
  <span className="gs-bars" aria-hidden>
    {[20, 12, 12, 24, 24, 16, 34].map((h, i) => (
      <i key={i} style={{ height: h }} data-last={i === 6 || undefined} />
    ))}
  </span>
)
const PriceLine = () => (
  <svg
    className="gs-chart"
    viewBox="0 0 164.224 37.1371"
    preserveAspectRatio="none"
    aria-hidden
  >
    <defs>
      <linearGradient id="gs-price-fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--gs-green)" stopOpacity="0.5" />
        <stop offset="1" stopColor="var(--gs-green)" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path
      d="M13.2456 26.5076L6.98122 23.5229L0.716807 30.1371L0.258622 37.1371H163.591V9.28935L157.327 4.21321L151.063 7.38072H144.798L138.534 20.3147L132.269 25.7868L126.005 9.86804L119.741 21.533L113.476 24.0203L107.212 2.132L100.947 1.13707L94.6829 31.4822L88.4185 33.4721L82.1541 27.5026L75.8897 31.9797L69.6253 11.5838L63.3609 12.0812L57.0965 8.10154L50.8321 25.5127L44.5677 7.60408L38.3033 13.0762L32.0388 4.6193L25.7744 16.5584L19.51 11.0863L13.2456 26.5076Z"
      fill="url(#gs-price-fade)"
    />
    <path
      d="M0.71759 29.9336L6.98199 23.4792L13.2464 26.4582L19.5108 11.0669L25.7752 16.5283L32.0396 4.61252L38.304 13.0529L44.5684 7.59147L50.8328 25.4652L57.0972 8.08797L63.3616 12.0599L69.626 11.5634L75.8904 31.9196L82.1548 27.4512L88.4192 33.4091L94.6836 31.4231L100.948 1.13707L107.212 2.13006L113.477 23.9757L119.741 21.4933L126.006 9.85102L132.27 25.7388L138.534 20.2774L144.799 7.36856H151.063L157.328 4.13707L163.592 9.24229"
      stroke="var(--gs-green)"
      strokeWidth="2"
      fill="none"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
)
const CapCurve = () => (
  <svg
    className="gs-chart"
    viewBox="0 0 164 36"
    preserveAspectRatio="none"
    aria-hidden
  >
    <path
      d="M0.67 28.75C57.45 -22.25 109.37 57.75 159.67 10.75"
      stroke="var(--gs-blue)"
      strokeWidth="2"
      fill="none"
      vectorEffect="non-scaling-stroke"
    />
    <circle cx="160" cy="10.5" r="4" fill="var(--gs-blue)" />
  </svg>
)

const NETWORK_METRICS = (
  <>
    <div className="gs-metrics" data-gs-network>
      <Metric
        icon={<TbBuildingBroadcastTowerFilled />}
        label="Daily Transactions"
        value={NETWORK.daily}
        tone="var(--gs-blue)"
        chart={<Bars />}
      />
      <Metric
        icon={<TbDiamondsFilled />}
        label="ETH Price"
        value={NETWORK.price}
        tone="var(--gs-green)"
        chart={<PriceLine />}
      />
      <Metric
        icon={<TbGlobeFilled />}
        label="Market Cap"
        value={NETWORK.cap}
        tone="var(--gs-blue)"
        chart={<CapCurve />}
      />
    </div>
    <div className="gs-metrics">
      <Metric
        icon={<TbVersionsFilled />}
        label="Total Blocks"
        value={NETWORK.blocks}
        tone="var(--gs-indigo)"
      />
      <Metric
        icon={<TbClockFilled />}
        label="Avg Block Time"
        value={NETWORK.blockTime}
        tone="var(--gs-cyan)"
      />
      <Metric
        icon={<TbFolderFilled />}
        label="Wallet Addresses"
        value={NETWORK.wallets}
        tone="var(--gs-teal)"
      />
    </div>
  </>
)

const ADDRESS_METRICS: Array<[React.ReactNode, string]> = [
  [<TbKeyframesFilled key="k" />, "var(--gs-violet)"],
  [<TbArrowsLeftRight key="a" />, "var(--gs-indigo)"],
  [<TbArrowBigDownLinesFilled key="d" />, "var(--gs-blue)"],
  [<TbGaugeFilled key="g" />, "var(--gs-cyan)"],
  [<TbGlobeFilled key="o" />, "var(--gs-teal)"],
  [<TbNetwork key="n" />, "var(--gs-grass)"],
]

// ── The app ──────────────────────────────────────────────────────────────

export function GoldskyApp({
  start = {},
  theme,
  chrome,
}: {
  start?: Start
  theme: GsTheme
  /** Draw the browser's bar over the page, with the page's address in it. */
  chrome?: boolean
}) {
  const [view, setView] = useState(start.view ?? "explore")
  const [address, setAddress] = useState(start.address ?? VITALIK)
  const [tab, setTab] = useState(start.tab ?? "Overview")
  const [open, setOpen] = useState(start.open ?? view === "explore")
  const [list, setList] = useState<keyof typeof LISTS>("Recent")
  const [recent, setRecent] = useState(LISTS.Recent)
  const [query, setQuery] = useState(start.query ?? "")
  const [copied, setCopied] = useState(false)
  const [tableQuery, setTableQuery] = useState({ tokens: "", txns: "" })
  const root = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const thumb = useScrollThumb(root)

  const q = query.trim()
  const matches = useMemo(
    () =>
      q
        ? KNOWN.filter(
            (a) =>
              a.address.toLowerCase().includes(q.toLowerCase()) ||
              a.name?.toLowerCase().includes(q.toLowerCase())
          ).slice(0, 5)
        : [],
    [q]
  )
  const items = q ? matches : list === "Recent" ? recent : LISTS[list]

  // What is typed, from the field's own `input` event (which the demo
  // cursor's typing sends too).
  const typed = useRef((value: string) => {
    setQuery(value)
    setOpen(true)
  })
  useEffect(() => {
    const el = input.current
    if (!el) return
    const heard = () => typed.current(el.value)
    el.addEventListener("input", heard)
    return () => el.removeEventListener("input", heard)
  }, [view])

  // ⌘ + / (or Ctrl + /) goes to the field from anywhere in the page, as the
  // file's address page offers; only while the keyboard is in the explorer.
  const onKeys = (e: React.KeyboardEvent) => {
    if (e.key === "/" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      input.current?.focus()
      setOpen(true)
    }
  }

  // A press outside the search closes its dropdown.
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (
        !root.current?.querySelector(".gs-search")?.contains(e.target as Node)
      )
        setOpen(false)
    }
    document.addEventListener("pointerdown", away)
    return () => document.removeEventListener("pointerdown", away)
  }, [open])

  const go = (a: Address | string) => {
    const next = typeof a === "string" ? a : a.address
    setAddress(next)
    setView("address")
    setTab("Overview")
    setOpen(false)
    setQuery("")
    if (input.current) input.current.value = ""
    setRecent((r) =>
      [
        KNOWN.find((k) => same(k.address, next)) ?? { address: next },
        ...r.filter((k) => !same(k.address, next)),
      ].slice(0, 3)
    )
    scroller.current?.scrollTo({ top: 0 })
  }
  const home = () => {
    setView("explore")
    setOpen(true)
    setQuery("")
    if (input.current) input.current.value = ""
    scroller.current?.scrollTo({ top: 0 })
  }

  const known = KNOWN.find((k) => same(k.address, address))
  const isVitalik = same(address, VITALIK)
  const name = isVitalik ? "vitalik.eth" : known?.name
  const url =
    view === "explore"
      ? "goldsky.com/explore"
      : `goldsky.com/explore/${address}`

  const tokens = TOKENS.filter(
    (t) =>
      !tableQuery.tokens ||
      t.symbol.toLowerCase().includes(tableQuery.tokens.toLowerCase())
  )
  const txns = TXNS.filter(
    (t) =>
      !tableQuery.txns ||
      [t.hash, t.method, t.from, t.to].some((s) =>
        s.toLowerCase().includes(tableQuery.txns.toLowerCase())
      )
  )

  const dropdown = open && (
    <div className="gs-drop" data-gs-drop>
      {q ? (
        // Partial results: what matches, and the strongest one's metrics
        // already (the wireframes: "if match, maybe start showing rich
        // details already?").
        <>
          <div className="gs-list">
            {matches.length ? (
              matches.map((a) => (
                <button
                  key={a.address}
                  type="button"
                  className="gs-item"
                  data-gs-item={a.name ?? a.address}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => go(a)}
                >
                  <span className="gs-item-text">
                    <span>
                      <Hi text={a.address} q={q} />
                    </span>
                    {a.name && (
                      <small>
                        <Hi text={a.name} q={q} />
                      </small>
                    )}
                  </span>
                </button>
              ))
            ) : (
              <p className="gs-none">No address or domain matches “{q}”.</p>
            )}
          </div>
          {matches.length > 0 && same(matches[0].address, VITALIK) && (
            <div className="gs-metrics" data-gs-preview>
              <Metric
                icon={<TbZoomMoneyFilled />}
                label="Total Value"
                value={PROFILE.total}
                tone="var(--gs-text-2)"
              />
              <Metric
                icon={<TbKeyframesFilled />}
                label="Tokens"
                value="150"
                tone="var(--gs-violet)"
              />
              <Metric
                icon={<TbArrowsLeftRight />}
                label="Transactions"
                value="3,849"
                tone="var(--gs-indigo)"
              />
            </div>
          )}
        </>
      ) : (
        <>
          <div className="gs-drop-head">
            <span className="gs-pills" role="tablist">
              {(Object.keys(LISTS) as Array<keyof typeof LISTS>).map((each) => (
                <button
                  key={each}
                  type="button"
                  role="tab"
                  aria-selected={list === each}
                  className="gs-pill"
                  data-gs-list={each}
                  data-on={list === each || undefined}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setList(each)}
                >
                  {each}
                </button>
              ))}
            </span>
            <button
              type="button"
              className="gs-link"
              onMouseDown={(e) => e.preventDefault()}
            >
              View all
            </button>
          </div>
          <div className="gs-list">
            {items.map((a) => (
              <div key={a.address} className="gs-item" data-gs-row>
                <button
                  type="button"
                  className="gs-item-text"
                  data-gs-item={a.name ?? a.address}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => go(a)}
                >
                  <span>{a.address}</span>
                  {a.name && <small>{a.name}</small>}
                </button>
                {list === "Recent" && (
                  <button
                    type="button"
                    className="gs-x"
                    aria-label={`Remove ${a.name ?? a.address} from recent`}
                    data-gs-remove={a.name ?? a.address}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      setRecent((r) => r.filter((k) => k.address !== a.address))
                    }
                  >
                    <TbX />
                  </button>
                )}
              </div>
            ))}
            {items.length === 0 && (
              <p className="gs-none">No recent searches.</p>
            )}
          </div>
          {NETWORK_METRICS}
        </>
      )}
    </div>
  )

  return (
    // (The keys are the page's own, not a control's.)
    <div
      ref={root}
      className="gs"
      data-theme={theme}
      data-gs-view={view}
      onKeyDown={onKeys}
    >
      {chrome && <BrowserBar url={url} />}
      <div ref={scroller} className="gs-scroll" data-gs-scroll>
        <header className="gs-nav">
          <button
            type="button"
            className="gs-logo"
            onClick={home}
            aria-label="Goldsky"
          >
            <img
              src="/work/goldsky/mark.svg"
              width={24}
              height={25}
              alt=""
              draggable={false}
            />
            <span>Goldsky</span>
          </button>
          <nav className="gs-menu">
            <button
              type="button"
              className="gs-btn"
              data-on
              onClick={home}
              data-gs-explore
            >
              Explore
            </button>
            {["Products", "Company", "Docs"].map((label) => (
              <button key={label} type="button" className="gs-btn">
                {label}
                <TbChevronDown />
              </button>
            ))}
            <button type="button" className="gs-btn">
              Pricing
            </button>
          </nav>
          <button type="button" className="gs-btn gs-dash">
            Dashboard
            <TbLayoutGridFilled />
          </button>
        </header>

        <main className="gs-main">
          <div
            className="gs-search"
            data-open={open || undefined}
            data-gs-search
          >
            <label className="gs-field" data-gs-field>
              {view === "address" && (
                <TbSearch className="gs-field-icon" aria-hidden />
              )}
              <input
                ref={input}
                defaultValue={start.query}
                placeholder="Search address or domain"
                aria-label="Search address or domain"
                autoComplete="off"
                spellCheck={false}
                onFocus={() => setOpen(true)}
                onClick={() => setOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setOpen(false)
                  if (e.key === "Enter" && (matches[0] || q))
                    go(matches[0] ?? q)
                }}
              />
              {view === "address" && !open && (
                <kbd className="gs-kbd">⌘ + /</kbd>
              )}
            </label>
            {dropdown}
          </div>

          {view === "address" && (
            <article className="gs-page" data-gs-page>
              <header className="gs-profile">
                {isVitalik ? (
                  <img
                    className="gs-avatar"
                    src="/work/goldsky/vitalik.webp"
                    width={80}
                    height={80}
                    alt=""
                    draggable={false}
                  />
                ) : (
                  <span className="gs-avatar" data-blank aria-hidden />
                )}
                <div className="gs-who">
                  <span className="gs-address">
                    {isVitalik
                      ? "0xd8da6bf26964af9d7eed9e03e53415d37aa96045"
                      : address}
                    <button
                      type="button"
                      className="gs-copy"
                      aria-label="Copy the address"
                      data-gs-copy
                      onClick={() => {
                        setCopied(true)
                        window.setTimeout(() => setCopied(false), 1200)
                      }}
                    >
                      <TbCopy />
                    </button>
                    {copied && <span className="gs-copied">Copied</span>}
                  </span>
                  <h3>{name ?? short(address, 16)}</h3>
                  {isVitalik && (
                    <span className="gs-badges">
                      {PROFILE.badges.map(([top, bottom]) => (
                        <span key={top} className="gs-badge">
                          {top}
                          <small>{bottom}</small>
                        </span>
                      ))}
                    </span>
                  )}
                </div>
                {isVitalik && (
                  <div className="gs-total" data-gs-total>
                    <span className="gs-metric-label">
                      <TbZoomMoneyFilled />
                      Total Value
                    </span>
                    <span className="gs-metric-value">{PROFILE.total}</span>
                    <span className="gs-split">
                      {PROFILE.split.map((s) => (
                        <span key={s}>{s}</span>
                      ))}
                    </span>
                  </div>
                )}
              </header>

              <div className="gs-tabs" role="tablist">
                {(["Overview", "Portfolio", "Activity"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={tab === t}
                    className="gs-tab"
                    data-gs-tab={t}
                    data-on={tab === t || undefined}
                    onClick={() => setTab(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {!isVitalik ? (
                <p className="gs-none gs-none-page">
                  This demo has one address’s data, vitalik.eth’s, as the design
                  does.
                </p>
              ) : (
                <>
                  {tab === "Overview" && (
                    <div
                      className="gs-metrics gs-metrics-6"
                      data-gs-address-metrics
                    >
                      {PROFILE.metrics.map(([label, value], i) => (
                        <Metric
                          key={label}
                          icon={ADDRESS_METRICS[i][0]}
                          label={label}
                          value={value}
                          tone={ADDRESS_METRICS[i][1]}
                        />
                      ))}
                    </div>
                  )}
                  {tab !== "Activity" && (
                    <section className="gs-section" data-gs-tokens>
                      <header>
                        <div>
                          <h4>Tokens</h4>
                          <p>
                            Top 5 from a total of 276 tokens with a value of
                            $5,543,009
                          </p>
                        </div>
                        <TableTools
                          onAll={() => setTab("Portfolio")}
                          value={tableQuery.tokens}
                          set={(v) =>
                            setTableQuery((t) => ({ ...t, tokens: v }))
                          }
                        />
                      </header>
                      <table className="gs-table" data-cols="4">
                        <thead>
                          <tr>
                            <th>Token</th>
                            <th>Price</th>
                            <th>Balance</th>
                            <th>Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tokens.map((t) => (
                            <tr key={t.symbol} data-gs-token={t.symbol}>
                              <td>
                                <span className="gs-token">
                                  <img
                                    src={`/work/goldsky/tokens/${t.icon}.webp`}
                                    width={32}
                                    height={32}
                                    alt=""
                                    draggable={false}
                                  />
                                  {t.symbol}
                                </span>
                              </td>
                              <td>{t.price}</td>
                              <td>{t.balance}</td>
                              <td>{t.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </section>
                  )}
                  {tab !== "Portfolio" && (
                    <section className="gs-section" data-gs-txns>
                      <header>
                        <div>
                          <h4>Transactions</h4>
                          <p>
                            Latest 5 from a total of 3,820 transactions (+2
                            Pending)
                          </p>
                        </div>
                        <TableTools
                          onAll={() => setTab("Activity")}
                          value={tableQuery.txns}
                          set={(v) => setTableQuery((t) => ({ ...t, txns: v }))}
                        />
                      </header>
                      <table className="gs-table" data-cols="6">
                        <thead>
                          <tr>
                            <th>Txn Hash, Age</th>
                            <th>Method</th>
                            <th>Block</th>
                            <th>From</th>
                            <th>To</th>
                            <th>Value, Txn Fee</th>
                          </tr>
                        </thead>
                        <tbody>
                          {txns.map((t) => (
                            <tr key={t.hash} data-gs-txn={t.hash.slice(0, 10)}>
                              <td>
                                <span className="gs-two">
                                  <span className="gs-hash">
                                    {short(t.hash, 12)}
                                  </span>
                                  <small>{t.age}</small>
                                </span>
                              </td>
                              <td>{t.method}</td>
                              <td>
                                {t.block === "Pending" ? (
                                  <span className="gs-tag" data-tone="warning">
                                    Pending
                                  </span>
                                ) : (
                                  t.block
                                )}
                              </td>
                              <td>
                                <span className="gs-from">
                                  <span>{short(t.from, 13)}</span>
                                  <span
                                    className="gs-tag"
                                    data-tone={
                                      t.dir === "In" ? "success" : "warning"
                                    }
                                  >
                                    {t.dir}
                                  </span>
                                </span>
                              </td>
                              <td>
                                {t.to.startsWith("0x") ? short(t.to, 13) : t.to}
                              </td>
                              <td>
                                <span className="gs-two">
                                  <span>{t.value}</span>
                                  <small>{t.fee}</small>
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </section>
                  )}
                </>
              )}
            </article>
          )}
        </main>
      </div>
      <i ref={thumb} className="scroll-thumb" aria-hidden />
    </div>
  )
}

/** A table's tools: View all, Filter, and a search that filters its rows. */
function TableTools({
  onAll,
  value,
  set,
}: {
  onAll: () => void
  value: string
  set: (value: string) => void
}) {
  const field = useRef<HTMLInputElement>(null)
  const setRef = useRef(set)
  useEffect(() => {
    setRef.current = set
  })
  useEffect(() => {
    const el = field.current
    if (!el) return
    const heard = () => setRef.current(el.value)
    el.addEventListener("input", heard)
    return () => el.removeEventListener("input", heard)
  }, [])
  return (
    <span className="gs-tools">
      <button type="button" className="gs-link" onClick={onAll}>
        View all
      </button>
      <button type="button" className="gs-filter">
        Filter
        <TbChevronDown />
      </button>
      <label className="gs-mini" data-gs-mini>
        <TbSearch aria-hidden />
        <input
          ref={field}
          defaultValue={value}
          placeholder="Search"
          aria-label="Search the table"
        />
      </label>
    </span>
  )
}
