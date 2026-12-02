/**
 * Preloads for Anthropic Sans, Serif, and Mono (declared in
 * src/claude-ds.css), for the head of the two design systems' docs.
 */
export const DOCS_FONTS = ["sans", "serif", "mono"].map((name) => ({
  rel: "preload",
  as: "font",
  type: "font/woff2",
  href: `/fonts/anthropic-${name}-variable.woff2`,
  crossOrigin: "anonymous" as const,
}))
