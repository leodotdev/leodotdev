// The thread: /work/claude-thread, the Claude.com project told as a text
// conversation (Leo, 2026-12-08: "the entire thing should read as an
// iMessage thread asking about the project… casual and lowercase and quick
// and quirky. all my work should be interactive attachments").
//
// It is Leo's phone: his messages are the blue ones on the right, and the
// other side, who asks, is made up. The script follows the guide he wrote
// that day ("use as guide, not source of truth"): they ask what this is;
// he says who it was for, sends DBCo's clips, says what he did, when, and
// with whom; then the system a level at a time, each level's pieces sent
// as attachments. Texts start lowercase, but "I" and names keep their
// capitals. What he says of his part is only what he has said of it; the
// lines past his guide are a draft he has not read.

export type Who = "leo" | "sam"

export const PEOPLE: Record<Exclude<Who, "leo">, { name: string }> = {
  sam: { name: "Sam" },
}

/** A tapback on a message: who left it, and which. */
export type Tap = { by: Who; emoji: string }

/** A piece of the work, sent as a picture that opens its live demo. */
export type Work = {
  /** The docs' part it opens (a slug of the Claude docs). */
  slug: string
  title: string
  /** What Leo says of it first in the demo's own thread, before its notes. */
  says: Array<string>
}

export type Item =
  | { kind: "time"; text: string }
  /** A text. `[words](address)` in it is a link. */
  | { kind: "text"; from: Who; text: string; taps?: Array<Tap> }
  /** The studio's clips of the finished site, as videos sent together. */
  | { kind: "clips"; from: "leo" }
  /** Pieces of the work, sent together. */
  | { kind: "works"; from: "leo"; works: Array<Work>; taps?: Array<Tap> }

/** What a link's preview says of it, by its address: the card a link gets
    under the text that holds it, as Messages makes one of a link sent. */
export const LINKS: Record<string, { title: string } | undefined> = {
  "https://dbco.online/": { title: "DBCo" },
  "https://x.com/jordanegstad": { title: "Jordan Egstad (@jordanegstad)" },
  "https://x.com/stewartsc": { title: "Stewart Scott-Curran (@stewartsc)" },
  "https://atomicdesign.bradfrost.com/": {
    title: "Atomic Design by Brad Frost",
  },
}

const piece = (slug: string, title: string, ...says: Array<string>): Work => ({
  slug,
  title,
  says,
})
const works = (...all: Array<Work>): Item => ({
  kind: "works",
  from: "leo",
  works: all,
})
const say = (from: Who, text: string, ...taps: Array<Tap>): Item => ({
  kind: "text",
  from,
  text,
  taps: taps.length ? taps : undefined,
})

export const THREAD: Array<Item> = [
  { kind: "time", text: "Today 9:41 AM" },
  say("sam", "hey, so what’s this"),
  say("leo", "oh hi! this one was for [DBCo](https://dbco.online/)"),
  { kind: "clips", from: "leo" },
  say("leo", "DBCo made those clips, not me"),
  say("leo", "I helped design the atomic ⚛️ design system"),
  say("leo", "and I helped design the web pages and templates for the site"),
  say(
    "leo",
    "this was 2025–’26, with [Jordan Egstad](https://x.com/jordanegstad) and [Stewart Scott-Curran](https://x.com/stewartsc)"
  ),
  say("sam", "what do you mean atomic?"),
  say(
    "leo",
    "I think [Brad Frost](https://atomicdesign.bradfrost.com/) championed it way back. small things first, then bigger things made out of them"
  ),
  say(
    "leo",
    "atoms are the foundation: colors, type, sizes, the basic rules of the system"
  ),
  works(
    piece(
      "color",
      "Color",
      "the neutrals, the secondary colors, and the five themes",
      "the palette came from the client"
    ),
    piece(
      "typography",
      "Typography",
      "the type styles, in the system’s own faces",
      "every size is fluid: it follows the width of the page"
    ),
    piece(
      "layout",
      "Layout",
      "the grid, the breakpoints, and the spacing scale",
      "I helped build the spacing scale, then applied it"
    ),
    piece(
      "iconography",
      "Iconography",
      "the icons and the illustrations",
      "these came from the client too"
    )
  ),
  say("leo", "tap any of these btw, they’re live"),
  say(
    "leo",
    "a lot of the atoms came from the client, Anthropic. I helped document, wire up, update, and fine-tune them"
  ),
  say("sam", "ok and molecules?"),
  say(
    "leo",
    "atoms put together into small working things: buttons, fields, menus, tooltips"
  ),
  works(
    piece(
      "buttons",
      "Buttons",
      "the button, in every variant, size, and state",
      "watch it go through them"
    ),
    piece(
      "forms",
      "Forms",
      "fields, checkboxes, radios, and switches",
      "each one in every state"
    ),
    piece(
      "menu",
      "Menu",
      "one menu doing three jobs: navigation, prompt suggestions, and lists"
    ),
    piece("tooltip", "Tooltip", "the tooltip, on a skeleton of its page")
  ),
  say("leo", "one button. 48 variants 🫠", { by: "sam", emoji: "‼️" }),
  say(
    "leo",
    "we decided what each one wears on all five themes, and I contrast tested them"
  ),
  say("sam", "so organisms are the big ones"),
  say(
    "leo",
    "yep, whole sections of a page: the header, the heroes, the cards, the footer"
  ),
  works(
    piece(
      "navigation",
      "Navigation",
      "the site’s header",
      "it folds into a menu as it narrows. the cursor drags it down to a phone"
    ),
    piece(
      "heroes",
      "Page Heroes",
      "the three page heroes, one at a time",
      "each on a skeleton of its page"
    ),
    piece(
      "cards",
      "Cards",
      "the cards, on a skeleton of the page they sit in",
      "they change layout as they narrow"
    ),
    piece(
      "footer",
      "Footer",
      "the footer",
      "it starts on the prompt input, which is the bit that’s mine"
    )
  ),
  say(
    "leo",
    "I flexboxed and gridded everything, so it all folds down to a phone properly"
  ),
  say("leo", "the prompt box in the footer is my own design 🥹", {
    by: "sam",
    emoji: "❤️",
  }),
  say("sam", "ok flex"),
  say("leo", "then templates: whole pages made of all of the above"),
  works(
    piece(
      "home",
      "Home",
      "the home page, built from the organisms",
      "click in to scroll it yourself"
    ),
    piece(
      "pricing",
      "Pricing",
      "the pricing page",
      "it narrows to a tablet and a phone as the cursor goes"
    ),
    piece("claude-code", "Claude Code", "the Claude Code page"),
    piece("customer-story", "Customer Story", "a customer’s story")
  ),
  say("leo", "I also prototyped reveals and motion as options for the team"),
  say("sam", "and then you hand it off?"),
  say(
    "leo",
    "not quite. I went through the client’s comments, then did quality assurance on the built site"
  ),
  say("sam", "it came out really good", { by: "leo", emoji: "❤️" }),
  say("leo", "ty 🧡 a lot of people made it good"),
]
