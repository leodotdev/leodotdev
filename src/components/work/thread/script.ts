// The thread: /work/claude-thread, the Claude.com project told as a group
// text (Leo, 2026-12-08: "the entire thing should read as an iMessage
// thread asking about the project… casual and lowercase and quick and
// quirky. all my work should be interactive attachments").
//
// It is Leo's phone: his messages are the blue ones on the right. The two
// friends are made up. What he says of his part is only what he has said
// of it (CLAUDE.md, under the annotations), in a texting voice; it is a
// draft he has not read.

export type Who = "leo" | "maya" | "sam"

export const PEOPLE: Record<Exclude<Who, "leo">, { name: string }> = {
  maya: { name: "Maya" },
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
  | { kind: "text"; from: Who; text: string; taps?: Array<Tap> }
  | { kind: "work"; from: "leo"; work: Work; taps?: Array<Tap> }
  | { kind: "link"; from: "leo"; href: string; title: string; host: string }

const work = (slug: string, title: string, ...says: Array<string>): Item => ({
  kind: "work",
  from: "leo",
  work: { slug, title, says },
})
const say = (from: Who, text: string, ...taps: Array<Tap>): Item => ({
  kind: "text",
  from,
  text,
  taps: taps.length ? taps : undefined,
})

export const THREAD: Array<Item> = [
  { kind: "time", text: "Today 9:41 AM" },
  say("maya", "ok wait what’s the claude.com thing"),
  say("sam", "yeah what’s this about"),
  say("sam", "explain like we’re five 🧃"),
  say("leo", "lol ok"),
  say("leo", "anthropic was getting a new marketing site for claude"),
  {
    kind: "link",
    from: "leo",
    href: "https://claude.com/",
    title: "Claude",
    host: "claude.com",
  },
  say(
    "leo",
    "design business company brought me on as the third designer, with jordan and stewart"
  ),
  say("maya", "to do what tho"),
  say(
    "leo",
    "build out the design system and fine-tune it. then put the pages together from it"
  ),
  say(
    "leo",
    "atoms → molecules → organisms → templates. tiny stuff first, whole pages last"
  ),
  say("sam", "nerd", { by: "leo", emoji: "😂" }),
  say("leo", "these are all live btw. tap one"),
  work(
    "typography",
    "Typography",
    "the type styles, set in the system’s own faces",
    "every size is fluid, it follows the width of the page"
  ),
  say(
    "leo",
    "type ramp + spacing scale. helped build those, then applied them everywhere"
  ),
  say("maya", "did you pick the fonts"),
  say(
    "leo",
    "nope. fonts, palette, icons, illustrations mostly came from the client. i worked with them, didn’t make them"
  ),
  work(
    "buttons",
    "Buttons",
    "the button, in every variant, size, and state",
    "watch it go through them"
  ),
  say("leo", "one button. 48 variants 🫠", { by: "maya", emoji: "‼️" }),
  say(
    "leo",
    "five themes too. we decided what every component wears on each one, and i contrast tested all of it"
  ),
  work(
    "forms",
    "Forms",
    "fields, checkboxes, radios, switches",
    "each one in every state"
  ),
  say("sam", "does it work on my phone"),
  work(
    "navigation",
    "Navigation",
    "the site’s header",
    "it folds into a menu as it narrows. the cursor drags it down to a phone"
  ),
  say(
    "leo",
    "everything’s flexboxed and gridded so it folds down properly. device sizes and accessibility were on me to account for"
  ),
  work(
    "cards",
    "Cards",
    "the cards, on a skeleton of the page they sit in",
    "they change layout as they narrow"
  ),
  say("sam", "ok that’s kinda sick", { by: "leo", emoji: "❤️" }),
  work(
    "footer",
    "Footer",
    "the footer",
    "starts on the prompt input, which is the bit that’s mine"
  ),
  say("leo", "the prompt box in the footer is my own design 🥹", {
    by: "maya",
    emoji: "❤️",
  }),
  say("maya", "ok flex"),
  work(
    "heroes",
    "Page Heroes",
    "the three page heroes, one at a time",
    "each on a skeleton of its page"
  ),
  say(
    "leo",
    "also prototyped reveals and motion as options for the team. didn’t lead that, just gave them things to pick from"
  ),
  say("leo", "then the templates. whole pages made of all of the above"),
  work(
    "home",
    "Home",
    "the home page, built from the organisms",
    "click in to scroll it yourself"
  ),
  work(
    "pricing",
    "Pricing",
    "the pricing page",
    "it narrows to a tablet and a phone as the cursor goes"
  ),
  say("sam", "and then you just… hand it off?"),
  say(
    "leo",
    "nah. went through the client’s comments, then did quality assurance on the built site"
  ),
  say("maya", "so you’re why it looks right on my cracked iphone"),
  say("leo", "me and a lot of other people lol", { by: "sam", emoji: "😂" }),
  say("sam", "proud of u 🧡", { by: "leo", emoji: "❤️" }),
  say("leo", "ty ty. ok back to work"),
]
