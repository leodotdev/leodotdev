// /work/powersearch's sample data: what the Figma file's typeahead frames
// show (file `XjczIDoqy5kjW8I6vooJA3`, "PowerSearch"), as one set the
// working copy can search. The file names its people after characters in
// film and television and after public figures, with their pictures
// (public/work/powersearch/people/). Names in it that might be real
// colleagues' are left out, and so are the internal teams, groups, and
// tools it names: they are stood in for by made-up ones (the groups' and
// teams' names are the ones /work/marks uses for Facebook's internal tools,
// "Prime Systems" and "xStudio"). The tasks the search finds are made up
// too: the file leaves its results card empty ("results view and behavior
// vary widely per product/usage").

export type Person = {
  id: string
  name: string
  /** The line under the name: a person's kind and team, as the file has it. */
  line: string
  /** A picture in public/work/powersearch/people/. */
  photo?: string
  /** A group, drawn as a tile with its first letter. */
  group?: string
}

const p = (id: string, name: string, line: string): Person => ({
  id,
  name,
  line,
  photo: id,
})

export const PEOPLE: Array<Person> = [
  p("kimmy-schmidt", "Kimmy Schmidt", "Employee - Services"),
  p("amy-santiago", "Amy Santiago", "Employee - State & Local"),
  p("titus-andromedon", "Titus Andromedon", "Employee - Traffic Infra"),
  p("cher-horowitz", "Cher Horowitz", "Employee - Traffic Infra"),
  p("michael-jordan", "Michael Jordan", "Employee - Traffic Infra"),
  p("inigo-montoya", "Inigo Montoya", "Employee - Bootcamp"),
  p("charles-boyle", "Charles Boyle", "Affiliated User - Contractor"),
  p("michael-scott", "Michael Scott", "Employee - xStudio"),
  p("moesha-mitchell", "Moesha D. Mitchell", "Employee - Developer Infra"),
  p("john-mcclane", "John McClane", "Affiliated User - Contractor"),
  p("clarissa-darling", "Clarissa Darling", "Employee - Messenger"),
  p("stephen-colbert", "Stephen Colbert", "Employee - Newsfeed"),
  p("george-carver", "George W. Carver", "Employee - Newsfeed"),
  p("claire-dunphy", "Claire Dunphy", "Affiliated User - Interior Design"),
  p("corey-matthews", "Corey Matthews", "Employee - Learning Management"),
  p("catherine-the-great", "Catherine the Great", "Employee - Messenger"),
  p("neil-catrick-harris", "Neil Catrick Harris", "Employee - Newsfeed"),
  p("stimpson-cat", "Stimpson J. Cat", "Affiliated User - Contractor"),
  p(
    "george-catstanza",
    "George Catstanza",
    "Affiliated User - Interior Design"
  ),
  p("catherine-zeta-jones", "Catherine Zeta Jones", "Employee - Messenger"),
  p("cat-stevens", "Cat Stevens", "Employee - Learning Management"),
  p("cleo-catra", "Cleo Catra", "Employee - Services"),
  p("adam-savage", "Adam Savage", "Employee - Services"),
  p("adam-scott", "Adam Scott", "Employee - News Research"),
  p("adam-vinatieri", "Adam Vinatieri", "Employee - xStudio"),
  p("john-q-adams", "John Q. Adams", "Affiliated User - Contractor"),
  p("adrian-pennino", "Adrian Pennino", "Employee - Traffic Infra"),
  p("wednesday-adams", "Wednesday Adams", "Employee - Bootcamp"),
  p("adele-adkins", "Adele L. B. Adkins", "Employee - Sound Engineering"),
  p("kevin-mcallister", "Kevin Mcallister", "Employee - PSUI"),
]

/** The groups the file lists among people (made-up names: see above). */
export const GROUPS: Array<Person> = [
  {
    id: "service-cockpit",
    name: "Service Cockpit",
    line: "Group - Prime Systems",
    group: "#fa383e",
  },
  { id: "psui", name: "PSUI", line: "Group - Prime Systems", group: "#1877f2" },
  {
    id: "xstudio-core",
    name: "xStudio System Core",
    line: "Group - xStudio",
    group: "#2abba7",
  },
  {
    id: "ads-manager-eng",
    name: "Ads Manager Eng",
    line: "Group - Traffic Infra",
    group: "#f7923b",
  },
  {
    id: "ads-manager-performance",
    name: "Ads Manager Performance",
    line: "Group - Prime Systems",
    group: "#8c72cb",
  },
]

export const EVERYONE = [...PEOPLE, ...GROUPS]

export const personOf = (id: string) => EVERYONE.find((who) => who.id === id)

/** The tags the file shows, with its internal ones made up afresh. */
export const TAGS: Array<string> = [
  "monorepo",
  "git",
  "contracts",
  "newsroom",
  "product matrix",
  "react",
  "prime-systems",
  "control completed",
  "lint checked",
  "Change Order",
  "continuous integration",
  "Cathay Pacific",
  "catch ’em all",
  "cat letters",
  "catify-misclassification",
  "Catholic Health Initiatives",
  "catalina-pidget",
  "blocking",
  "contextual",
  "urgent",
  "pending-review",
  "needs design",
  "upcoming-changes",
  "cornerstone",
  "critical-path",
]

/**
 * A field: what a token's first part names. The file's Fields column lists
 * Creator, Description, Owner, Priority, Progress, and Status, then "View
 * all…"; its blended column also suggests Category and Tags ("Category
 * is…", "Tags include…"). A field takes people, tags, or one of its own
 * values, and one value or several (the file: "e.g. Only accepts one
 * value", "e.g. accepts more than one value").
 */
export type Field = {
  id: string
  name: string
  /** The operator the token reads with: "is", or "include" for Tags. */
  op: string
  takes: "people" | "tags" | "text" | Array<string>
  many: boolean
}

export const FIELDS: Array<Field> = [
  { id: "creator", name: "Creator", op: "is", takes: "people", many: false },
  {
    id: "description",
    name: "Description",
    op: "has",
    takes: "text",
    many: false,
  },
  { id: "owner", name: "Owner", op: "is", takes: "people", many: true },
  {
    id: "priority",
    name: "Priority",
    op: "is",
    takes: ["Critical", "High", "Medium", "Low", "Wishlist"],
    many: false,
  },
  {
    id: "progress",
    name: "Progress",
    op: "is",
    takes: ["Not Started", "In Progress", "In Review", "Done"],
    many: false,
  },
  {
    id: "status",
    name: "Status",
    op: "is",
    takes: ["Open", "Blocked", "Closed"],
    many: false,
  },
  {
    id: "subscribers",
    name: "Subscribers",
    op: "include",
    takes: "people",
    many: true,
  },
  { id: "tags", name: "Tags", op: "include", takes: "tags", many: true },
  {
    id: "category",
    name: "Category",
    op: "is",
    takes: ["Bug", "Feature", "Design", "Research", "Infra"],
    many: false,
  },
]

/** The Fields column: the file's six, in its order. */
export const FIELD_LIST = [
  "creator",
  "description",
  "owner",
  "priority",
  "progress",
  "status",
]

export const fieldOf = (id: string) =>
  FIELDS.find((field) => field.id === id) as Field

/**
 * The blended column's recent searches, as the file writes them: a field
 * and its value in bold, "Recent" under them.
 */
export type Recent = { field: string; value: string; person?: string }

export const RECENTS: Array<Recent> = [
  { field: "priority", value: "Critical" },
  { field: "owner", value: "Kimmy Schmidt", person: "kimmy-schmidt" },
  {
    field: "owner",
    value: "Catherine the Great",
    person: "catherine-the-great",
  },
  { field: "tags", value: "needs design" },
  { field: "status", value: "Blocked" },
]

/**
 * The resting typeahead, before anything is typed ("pre-fetched contextual
 * suggestions/results", as the file's frames have them).
 */
export const RESTING = {
  blended: [
    "kimmy-schmidt",
    "amy-santiago",
    "titus-andromedon",
    "service-cockpit",
    "cher-horowitz",
    "michael-jordan",
  ],
  people: [
    "inigo-montoya",
    "charles-boyle",
    "michael-scott",
    "moesha-mitchell",
    "john-mcclane",
  ],
  tags: ["monorepo", "git", "contracts", "newsroom", "product matrix", "react"],
  // A field's own columns once it is a token: its recent values and its
  // favorites (the file's "Recent {Values}" and "Favorite {Values}").
  recent: [
    "inigo-montoya",
    "xstudio-core",
    "psui",
    "charles-boyle",
    "adam-scott",
  ],
  favorite: [
    "michael-scott",
    "kevin-mcallister",
    "moesha-mitchell",
    "john-mcclane",
  ],
}

/** A task the search can find (made up; the file draws no results). */
export type Task = {
  id: number
  title: string
  owner: Array<string>
  creator: string
  subscribers: Array<string>
  priority: string
  progress: string
  status: string
  category: string
  tags: Array<string>
}

const t = (
  id: number,
  title: string,
  owner: Array<string>,
  creator: string,
  priority: string,
  status: string,
  progress: string,
  category: string,
  tags: Array<string>,
  subscribers: Array<string> = []
): Task => ({
  id,
  title,
  owner,
  creator,
  subscribers,
  priority,
  progress,
  status,
  category,
  tags,
})

export const TASKS: Array<Task> = [
  t(
    41256032,
    "Typeahead results jump while they load",
    ["catherine-the-great"],
    "kimmy-schmidt",
    "High",
    "Open",
    "In Progress",
    "Bug",
    ["react", "pending-review"],
    ["adam-savage"]
  ),
  t(
    41256118,
    "Save a search from the field",
    ["catherine-the-great", "adam-savage"],
    "amy-santiago",
    "Medium",
    "Open",
    "In Review",
    "Feature",
    ["needs design", "upcoming-changes"]
  ),
  t(
    41257004,
    "Tokens: one delete de-tokenizes",
    ["adam-savage"],
    "catherine-the-great",
    "High",
    "Open",
    "In Progress",
    "Feature",
    ["react", "contextual"]
  ),
  t(
    41257210,
    "Highlight matches in names and tags",
    ["catherine-the-great"],
    "michael-scott",
    "Low",
    "Closed",
    "Done",
    "Design",
    ["needs design"]
  ),
  t(
    41258031,
    "Monorepo build times on the search service",
    ["moesha-mitchell"],
    "titus-andromedon",
    "Critical",
    "Blocked",
    "In Progress",
    "Infra",
    ["monorepo", "continuous integration", "blocking"]
  ),
  t(
    41258092,
    "Rank people by how often they are searched for",
    ["kimmy-schmidt", "catherine-the-great"],
    "inigo-montoya",
    "Medium",
    "Open",
    "Not Started",
    "Research",
    ["contextual", "cornerstone"]
  ),
  t(
    41259140,
    "Arrow keys between typeahead columns",
    ["adam-savage", "charles-boyle"],
    "amy-santiago",
    "Medium",
    "Open",
    "In Review",
    "Feature",
    ["react"]
  ),
  t(
    41259377,
    "Contracts dashboard filters",
    ["john-mcclane"],
    "cher-horowitz",
    "Low",
    "Open",
    "Not Started",
    "Feature",
    ["contracts"]
  ),
  t(
    41260015,
    "Newsroom tag cleanup",
    ["stephen-colbert"],
    "clarissa-darling",
    "Wishlist",
    "Open",
    "Not Started",
    "Infra",
    ["newsroom", "lint checked"]
  ),
  t(
    41260208,
    "Skeleton rows while results load",
    ["catherine-the-great"],
    "kimmy-schmidt",
    "High",
    "Closed",
    "Done",
    "Design",
    ["needs design", "react"]
  ),
  t(
    41261450,
    "Owner field takes more than one person",
    ["adam-savage", "kimmy-schmidt"],
    "catherine-the-great",
    "High",
    "Open",
    "In Progress",
    "Feature",
    ["upcoming-changes", "critical-path"]
  ),
  t(
    41261602,
    "Esc closes the typeahead, not the page",
    ["michael-scott"],
    "moesha-mitchell",
    "Medium",
    "Closed",
    "Done",
    "Bug",
    ["react"]
  ),
  t(
    41262188,
    "Product matrix export",
    ["titus-andromedon"],
    "michael-jordan",
    "Low",
    "Open",
    "In Progress",
    "Feature",
    ["product matrix"]
  ),
  t(
    41262931,
    "Did you mean? for misspelled names",
    ["inigo-montoya"],
    "catherine-the-great",
    "Wishlist",
    "Open",
    "Not Started",
    "Research",
    ["contextual", "upcoming-changes"]
  ),
  t(
    41263374,
    "Critical path for the launch review",
    ["amy-santiago"],
    "titus-andromedon",
    "Critical",
    "Open",
    "In Progress",
    "Infra",
    ["critical-path", "blocking", "urgent"]
  ),
  t(
    41263820,
    "Recent searches in the blended column",
    ["catherine-the-great", "michael-scott"],
    "adam-savage",
    "Medium",
    "Open",
    "In Review",
    "Feature",
    ["contextual"]
  ),
  t(
    41264412,
    "Git hooks for the tag linter",
    ["charles-boyle"],
    "john-mcclane",
    "Low",
    "Closed",
    "Done",
    "Infra",
    ["git", "lint checked"]
  ),
  t(
    41265001,
    "Favorites column for a field’s values",
    ["adam-savage"],
    "kimmy-schmidt",
    "Medium",
    "Open",
    "Not Started",
    "Design",
    ["needs design"]
  ),
  t(
    41265563,
    "Cat letters campaign tags",
    ["cat-stevens"],
    "cleo-catra",
    "Wishlist",
    "Open",
    "Not Started",
    "Research",
    ["cat letters", "catch ’em all"]
  ),
  t(
    41266210,
    "Change order approvals stuck in review",
    ["claire-dunphy"],
    "george-carver",
    "High",
    "Blocked",
    "In Review",
    "Bug",
    ["Change Order", "pending-review", "urgent"]
  ),
]
