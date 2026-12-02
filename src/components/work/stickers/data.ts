// /work/stickers: what the Sticker Tool's catalog holds. The first eight
// stickers are the ones in the Figma file's catalog (Sticker Tool, round 3),
// with its names, IDs, gatekeepers, collections, tags, tray orders, and tap
// variants. The file's Tray Preview shows sixteen stickers but its table
// only the eight, so the other eight are named and numbered here in the
// file's manner, to give the list something to scroll: their names, IDs,
// and orders are made up.

export type Tap = {
  /** The asset's own ID. */
  id: string
  img: string
  /** Its accessibility label; the file leaves some unwritten ("-"). */
  label: string
  size: string
}

export type Sticker = {
  /** The sticker's ID, as the catalog shows it. */
  id: string
  name: string
  img: string
  gks: Array<string>
  collections: Array<string>
  tags: Array<string>
  /** Its place in the tray: the old tool's hand-typed index. */
  order: number
  active: boolean
  taps: Array<Tap>
  /** The number on its picture: how many tap variants it has. */
  badge?: number
}

const art = (name: string) => `/work/stickers/${name}.webp`

export const STICKERS: Array<Sticker> = [
  {
    id: "1196200913864091",
    name: "whm_heart",
    img: art("whm-heart"),
    gks: ["fast_whm_2019"],
    collections: ["Normal"],
    tags: ["heart"],
    order: 3.606,
    active: true,
    taps: [
      {
        id: "1196200913864092",
        img: art("whm-heart"),
        label: "-",
        size: "1 mb",
      },
    ],
  },
  {
    id: "824027984605289",
    name: "vday19_valentine",
    img: art("valentine"),
    gks: ["fast_vday_2019"],
    collections: ["Valentine’s Day"],
    tags: ["heart"],
    order: 101.9,
    active: false,
    badge: 2,
    taps: [
      {
        id: "2196128260453483",
        img: art("valentine"),
        label: "-",
        size: "1.1 mb",
      },
      {
        id: "791793361198274",
        img: art("valentine"),
        label: "-",
        size: "1.1 mb",
      },
    ],
  },
  {
    id: "2051671598259966",
    name: "vday19_nope",
    img: art("nope"),
    gks: ["fast_vday_2019"],
    collections: ["Valentine’s Day"],
    tags: ["heart"],
    order: 102,
    active: true,
    badge: 2,
    taps: [
      { id: "2051671598259967", img: art("nope"), label: "-", size: "1 mb" },
      { id: "2051671598259968", img: art("nope"), label: "-", size: "1 mb" },
    ],
  },
  {
    id: "355533408326411",
    name: "6_iheart",
    img: art("iheart"),
    gks: ["valentines_stories_stickers"],
    collections: ["Valentine’s Day"],
    tags: ["heart", "love"],
    order: 102,
    active: true,
    taps: [
      { id: "824027984605289", img: art("iheart"), label: "", size: "1 mb" },
    ],
  },
  {
    id: "993616437481151",
    name: "05_lovethis",
    img: art("lovethis"),
    gks: ["camera_effects_sticker", "inspiration_stickers_ny_global"],
    collections: ["Normal"],
    tags: ["balloon", "heart"],
    order: 103,
    active: false,
    badge: 2,
    taps: [
      {
        id: "275728706344294",
        img: art("lovethis"),
        label: "text, love this",
        size: "1.2 mb",
      },
      {
        id: "1071957722965840",
        img: art("lovethis-2"),
        label: "text, love this",
        size: "1.1 mb",
      },
    ],
  },
  {
    id: "255784252002107",
    name: "vday19_face",
    img: art("face"),
    gks: ["fast_tray_2019_global"],
    collections: ["Valentine’s Day"],
    tags: ["heart"],
    order: 103.006,
    active: true,
    taps: [
      { id: "255784252002108", img: art("face"), label: "-", size: "1 mb" },
    ],
  },
  {
    id: "591236127982452",
    name: "5_heart",
    img: art("hug-heart"),
    gks: [],
    collections: [],
    tags: ["heart", "hug"],
    order: 104,
    active: false,
    taps: [
      {
        id: "275728706344294",
        img: art("hug-heart"),
        label: "-",
        size: "1 mb",
      },
    ],
  },
  {
    id: "1060476257455522",
    name: "Bye",
    img: art("bye"),
    gks: ["sticker_test_sept_pack2"],
    collections: [],
    tags: ["heart"],
    order: 104.1,
    active: true,
    badge: 3,
    taps: [
      { id: "1060476257455523", img: art("bye"), label: "-", size: "1 mb" },
      { id: "1060476257455524", img: art("bye"), label: "-", size: "1 mb" },
      { id: "1060476257455525", img: art("bye"), label: "-", size: "1 mb" },
    ],
  },
  // (From here on: the tray's other stickers, named in the file's manner.)
  {
    id: "731904455209118",
    name: "love_it",
    img: art("love-it"),
    gks: ["fast_tray_2019_global"],
    collections: ["Normal"],
    tags: ["love"],
    order: 3.6,
    active: true,
    taps: [
      {
        id: "731904455209119",
        img: art("love-it"),
        label: "-",
        size: "1.2 mb",
      },
    ],
  },
  {
    id: "408219630772345",
    name: "flowers_heart",
    img: art("flowers"),
    gks: ["fast_tray_2019_global"],
    collections: ["Mother’s Day"],
    tags: ["heart", "flowers"],
    order: 105,
    active: true,
    taps: [
      {
        id: "408219630772346",
        img: art("flowers"),
        label: "-",
        size: "1.4 mb",
      },
    ],
  },
  {
    id: "1522876039941207",
    name: "best_friends",
    img: art("best-friends"),
    gks: ["camera_effects_sticker"],
    collections: ["Normal"],
    tags: ["friends"],
    order: 105.5,
    active: true,
    taps: [
      {
        id: "1522876039941208",
        img: art("best-friends"),
        label: "-",
        size: "1.1 mb",
      },
    ],
  },
  {
    id: "664180257703391",
    name: "family_script",
    img: art("family"),
    gks: ["camera_effects_sticker"],
    collections: ["Normal"],
    tags: ["family"],
    order: 106,
    active: true,
    taps: [
      { id: "664180257703392", img: art("family"), label: "-", size: "1.2 mb" },
    ],
  },
  {
    id: "902771346650824",
    name: "cat_hearteyes",
    img: art("cat"),
    gks: ["fast_tray_2019_global"],
    collections: ["Normal"],
    tags: ["cat", "love"],
    order: 107,
    active: true,
    taps: [
      { id: "902771346650825", img: art("cat"), label: "-", size: "1 mb" },
    ],
  },
  {
    id: "377465912280663",
    name: "happy_heart",
    img: art("happy-heart"),
    gks: ["fast_vday_2019"],
    collections: ["Valentine’s Day"],
    tags: ["heart"],
    order: 107.5,
    active: true,
    taps: [
      {
        id: "377465912280664",
        img: art("happy-heart"),
        label: "-",
        size: "1 mb",
      },
    ],
  },
  {
    id: "1288034571196450",
    name: "heart_shades",
    img: art("shades"),
    gks: ["fast_vday_2019"],
    collections: ["Valentine’s Day"],
    tags: ["heart"],
    order: 108,
    active: true,
    taps: [
      {
        id: "1288034571196451",
        img: art("shades"),
        label: "-",
        size: "1.2 mb",
      },
    ],
  },
  {
    id: "549013728866172",
    name: "heart_pal",
    img: art("heart-pal"),
    gks: ["fast_vday_2019"],
    collections: ["Valentine’s Day"],
    tags: ["heart"],
    order: 109,
    active: true,
    taps: [
      {
        id: "549013728866173",
        img: art("heart-pal"),
        label: "-",
        size: "1.1 mb",
      },
    ],
  },
]

/** The tray as the file's Tray Preview has it, by sticker name. */
export const TRAY: Array<string> = [
  "love_it",
  "whm_heart",
  "vday19_valentine",
  "vday19_nope",
  "6_iheart",
  "05_lovethis",
  "vday19_face",
  "5_heart",
  "Bye",
  "flowers_heart",
  "best_friends",
  "family_script",
  "cat_hearteyes",
  "happy_heart",
  "heart_shades",
  "heart_pal",
]

/** What the file's Upload dialog takes in, in the order its frames add them. */
export const UPLOADS = [
  { img: art("livin-the-dream"), name: "livin’ the dream" },
  { img: art("good-vibes"), name: "good vibes" },
  { img: art("its-lit"), name: "it’s lit" },
  { img: art("nice"), name: "nice" },
]

/** The Activity tab's three lines, as the file has them. */
export const ACTIVITY = [
  { who: "Terry Jeffords", what: "Last edited", when: "Mar 8, 2019, 12:34 PM" },
  {
    who: "Amy Santiago",
    what: "Uploaded Tap Variant",
    when: "Mar 8, 2019, 12:34 PM",
  },
  // (Terry, Amy, Terry: the order in the picture Leo sent of it, 2026-12-02.)
  { who: "Terry Jeffords", what: "Uploaded", when: "Mar 8, 2019, 12:34 PM" },
]

export const SUGGESTED = {
  collections: ["Valentine’s Day", "Mother’s Day"],
  tags: ["colorful", "cartoon"],
}
