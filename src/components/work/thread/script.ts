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
// as attachments. Texts are sentences, capitalized and punctuated. What he says of his part is only what he has said of it; the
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
/** A link's card: its title, and a picture for its tile where the site has
    one (Leo, 2026-12-08: "get images for links if you can"). The pictures
    are not copied into this repo, since they are other people's: each is
    the site's own, at its own address (a site's share picture, a book's
    cover, an X account's picture by way of unavatar.io, which follows the
    account). The card's mark shows until one loads, and if it never does. */
export const LINKS: Record<
  string,
  { title: string; art?: string; fit?: "contain" } | undefined
> = {
  "https://dbco.online/": {
    title: "DBCo",
    art: "https://cdn.sanity.io/images/5jjj3zhb/production/26d57083c256073568048be49d8b0f3ff5858657-1200x630.png?w=192&h=192&fit=crop",
  },
  "https://claude.com/": { title: "Claude" },
  "https://www.anthropic.com/": { title: "Anthropic" },
  "https://x.com/jordanegstad": {
    title: "Jordan Egstad (@jordanegstad)",
    art: "https://unavatar.io/x/jordanegstad",
  },
  "https://x.com/stewartsc": {
    title: "Stewart Scott-Curran (@stewartsc)",
    art: "https://unavatar.io/x/stewartsc",
  },
  "https://atomicdesign.bradfrost.com/": {
    title: "Atomic Design by Brad Frost",
    art: "https://atomicdesign.bradfrost.com/images/book-cover.svg",
    fit: "contain",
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
/** Pieces sent together that the other side reacts to. */
const loved = (emoji: string, ...all: Array<Work>): Item => ({
  kind: "works",
  from: "leo",
  works: all,
  taps: [{ by: "sam", emoji }],
})
const sam = (emoji: string): Tap => ({ by: "sam", emoji })
const leo = (emoji: string): Tap => ({ by: "leo", emoji })
const say = (from: Who, text: string, ...taps: Array<Tap>): Item => ({
  kind: "text",
  from,
  text,
  taps: taps.length ? taps : undefined,
})

const color = piece(
  "color",
  "Color",
  "The neutrals, the secondary colors, and the five themes.",
  "The palette came from the client."
)
const typography = piece(
  "typography",
  "Typography",
  "The type styles, in the system’s own faces.",
  "Every size is fluid: it follows the width of the page."
)
const layout = piece(
  "layout",
  "Layout",
  "The grid, the breakpoints, and the spacing scale.",
  "I set up the spacing variables, then applied them."
)
const iconography = piece(
  "iconography",
  "Iconography",
  "The icons and the illustrations.",
  "These came from the client too."
)
const buttons = piece(
  "buttons",
  "Buttons",
  "The button, in every variant, size, and state.",
  "Watch it go through them."
)
const forms = piece(
  "forms",
  "Forms",
  "Fields, checkboxes, radios, and switches.",
  "Each one in every state."
)
const menu = piece(
  "menu",
  "Menu",
  "One menu doing three jobs: navigation, prompt suggestions, and lists."
)
const tooltip = piece(
  "tooltip",
  "Tooltip",
  "The tooltip, on a skeleton of its page."
)
const navigation = piece(
  "navigation",
  "Navigation",
  "The site’s header.",
  "It folds into a menu as it narrows. The cursor drags it down to a phone."
)
const heroes = piece(
  "heroes",
  "Page Heroes",
  "The three page heroes, one at a time.",
  "Each on a skeleton of its page."
)
const cards = piece(
  "cards",
  "Cards",
  "The cards, on a skeleton of the page they sit in.",
  "They change layout as they narrow."
)
const footer = piece(
  "footer",
  "Footer",
  "The footer.",
  "It starts on the prompt input, which is the part that’s mine."
)
const home = piece(
  "home",
  "Home",
  "The home page, built from the organisms.",
  "Click in to scroll it yourself."
)
const pricing = piece(
  "pricing",
  "Pricing",
  "The pricing page.",
  "It narrows to a tablet and a phone as the cursor goes."
)
const claudeCode = piece("claude-code", "Claude Code", "The Claude Code page.")
const story = piece("customer-story", "Customer Story", "A customer’s story.")

const headers = piece(
  "headers",
  "Headers",
  "What opens each section of a page, centered or to the left."
)
const features = piece(
  "features",
  "Features",
  "The feature highlights, as a section of a page."
)
const artifacts = piece(
  "artifacts",
  "Artifacts",
  "The artifact viewer, at five device sizes.",
  "Its tabs fold into a menu as it narrows."
)
const carousel = piece(
  "carousel",
  "Carousel",
  "The cards in a page’s margin, as a deck."
)
const tabs = piece("tabs", "Tabs", "The tabs.")
const select = piece("select", "Select", "The select.")
const accordion = piece(
  "accordion",
  "Accordion",
  "The accordion, on a skeleton of its page."
)
const proof = piece(
  "proof",
  "Proof",
  "Customers’ words and logos.",
  "The cards are a carousel that snaps."
)
const media = piece(
  "media",
  "Logo Wall & Video",
  "The logo wall and the video."
)
const api = piece("api", "API", "The API’s page.")
const storyIndex = piece(
  "customer-story-index",
  "Customer Story Index",
  "Every customer story, as a grid or a list."
)
const contactSales = piece(
  "contact-sales",
  "Contact Sales",
  "The contact forms."
)
const plansMax = piece("plans-max", "Max", "The Max plan’s page.")
const plansTeam = piece("plans-team", "Team", "The Team plan’s page.")
const plansEnterprise = piece(
  "plans-enterprise",
  "Enterprise",
  "The Enterprise plan’s page."
)
const aiAgents = piece(
  "solutions-ai-agents",
  "AI Agents",
  "The page for AI agents."
)
const coding = piece("solutions-coding", "Coding", "The page for coding.")
const support = piece(
  "solutions-customer-support",
  "Customer Support",
  "The page for customer support."
)
const education = piece(
  "solutions-education",
  "Education",
  "The page for education."
)
const finance = piece(
  "solutions-financial-services",
  "Financial Services",
  "The page for financial services."
)
const government = piece(
  "solutions-government",
  "Government",
  "The page for government."
)

// Sentence case and full stops (Leo, 2026-12-08: "more capitalization and
// better grammar"), the other side asking more and Leo walking through a
// piece at a time, sent on its own ("the interviewer should ask more
// questions and my side should do more walkthroughs of the work").
// Since then the sections are grouped, a message of Leo's to each, and a
// piece is not sent again on its own after its batch ("no need to converse
// on every section, they can be better grouped, like color and themes, type
// and size, units and spacing and corners").
// The atoms are not a batch: each is sent on its own, over the text about
// it ("these dont need to be a batch and can be down with each text about
// thems").
export const THREAD: Array<Item> = [
  { kind: "time", text: "Today 9:41 AM" },
  say("sam", "Hey, so what’s this? 👀"),
  say("leo", "Oh hi! 👋 This one was for [DBCo](https://dbco.online/)."),
  { kind: "clips", from: "leo" },
  say("leo", "DBCo made those clips, not me 🎬", sam("😍")),
  say("sam", "Nice. What was your part?"),
  say(
    "leo",
    "I helped build the atomic ⚛️ design system and the page templates for the [Claude.com](https://claude.com/) marketing website.",
    sam("👏")
  ),
  say("sam", "When was this?"),
  say(
    "leo",
    "2025–’26, with [Jordan Egstad](https://x.com/jordanegstad) and [Stewart Scott-Curran](https://x.com/stewartsc). They’d settled the creative direction with the client before I joined. I came in third, to turn it into a system."
  ),
  say("sam", "What do you mean by atomic? 🤔"),
  say(
    "leo",
    "I think [Brad Frost](https://atomicdesign.bradfrost.com/) championed it way back. Small things first, then bigger things made out of them 🧱",
    sam("👍")
  ),
  say(
    "leo",
    "Atoms are the foundation: colors, type, sizes, the basic rules of the system."
  ),
  works(color),
  say(
    "leo",
    "Color and themes: there are five, White, Ivory, Neutral 1, Dark 2, and Dark 3. When a color looked off on one of them, I moved it up or down its scale and updated the system ✅",
    sam("👏")
  ),
  say("leo", "Tap these, by the way. They’re live 👆"),
  say("sam", "Did you pick the colors? 🎨"),
  say(
    "leo",
    "No, the palette came from the client, [Anthropic](https://www.anthropic.com/). So did the typefaces, the icons, and the illustrations."
  ),
  works(iconography),
  say(
    "leo",
    "My part was helping document, wire up, update, and fine-tune them 🔧",
    sam("👍")
  ),
  works(typography),
  say(
    "leo",
    "Type and size: I fine-tuned and documented the type ramp. Every size is fluid, so it follows the width of the page.",
    sam("‼️")
  ),
  works(layout),
  say(
    "leo",
    "Units, spacing, and corners: these were all raw numbers at first. I set up the variables and swapped them in by hand 📏"
  ),
  say("sam", "OK, and molecules? 🧪"),
  say(
    "leo",
    "Atoms put together into small working things: buttons, fields, menus, tooltips."
  ),
  loved("😂", buttons, forms, menu, tooltip),
  say(
    "leo",
    "One button, 48 variants 🫠 Open it and watch the cursor go through the variants, sizes, and states."
  ),
  say("sam", "So organisms are the big ones? 🦠"),
  say(
    "leo",
    "Yep, whole sections of a page: the header, the heroes, the cards, the footer."
  ),
  loved(
    "🔥",
    navigation,
    heroes,
    headers,
    features,
    cards,
    artifacts,
    carousel,
    tabs,
    select,
    accordion,
    proof,
    media,
    footer
  ),
  say(
    "leo",
    "I rebuilt the sections in auto layout, so it all folds down properly. The header folds into a menu on a phone 📱",
    sam("👍")
  ),
  say(
    "leo",
    "The prompt box in the footer isn’t my design, but I made it a component, documented it, and tested it. Pick a chip and it writes an example prompt into the field.",
    sam("❤️")
  ),
  say("leo", "Then templates: whole pages made of all of the above 📄"),
  loved(
    "🤩",
    home,
    claudeCode,
    api,
    story,
    storyIndex,
    pricing,
    plansMax,
    plansTeam,
    plansEnterprise,
    contactSales,
    aiAgents,
    coding,
    support,
    education,
    finance,
    government
  ),
  say("sam", "Did you design those pages too?"),
  say(
    "leo",
    "I assembled most of the templates from the organisms. Once a desktop page was approved, I designed the phone version. Click into one to scroll it yourself."
  ),
  say("sam", "What about the motion? ✨"),
  say(
    "leo",
    "I prototyped the header’s menus and a footer that stayed folded up, with Claude Code. None of it shipped. We went with showing the whole footer at once 🤷"
  ),
  say("sam", "And then you handed it off?"),
  say(
    "leo",
    "Yep. I went through the client’s comments, and then we handed it off to the developers."
  ),
  say(
    "leo",
    "After that I did quality assurance on the built site and filed around a hundred tickets 🎟️",
    sam("😂")
  ),
  say("sam", "It came out really good 👏", leo("❤️")),
  say("leo", "Thank you 🧡 A lot of people made it great 🙌", sam("❤️")),
]
