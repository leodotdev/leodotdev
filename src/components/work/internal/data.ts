// /work/internal's sample data: what the Figma file's frames show, as one
// set. The file's own table and board do not quite agree (a lead is
// Working in one and Follow-up in the other, an email is pasted twice), and
// its table ends with three copies of one row to fill the list; here each
// person is one lead. They are named in the file after people in
// television comedies. What the file does not give is made up to match and
// marked so.

export type Status = "New" | "Working" | "Follow-up"

export const STATUSES: Array<Status> = ["New", "Working", "Follow-up"]

export type Lead = {
  id: string
  name: string
  email: string
  /** As the table writes it ("Jun 1"). */
  lastActivity: string
  /** As the table writes it ("6/1/2020"), and as a number to sort by. */
  firstCall: string
  at: number
  status: Status
  company: string
  /** Who the lead is assigned to, on its card. */
  owner: string
  /** A picture in `public/work/internal/people/`, where the file has one. */
  photo?: string
  title?: string
}

const day = (m: number, d: number) => m * 100 + d

export const LEADS: Array<Lead> = [
  {
    id: "april",
    name: "April Ludgate",
    email: "april@parks.gov",
    lastActivity: "Jun 1",
    firstCall: "6/1/2020",
    at: day(6, 1),
    status: "New",
    company: "Department of Parks and Recreation",
    owner: "John D.",
    photo: "april",
    title: "Deputy Director of Animal Control",
  },
  {
    id: "titus",
    name: "Titus Andromedon",
    email: "titus@parks.gov",
    lastActivity: "May 20",
    firstCall: "3/16/2020",
    at: day(3, 16),
    status: "New",
    company: "Department of Parks and Recreation",
    owner: "Kimmy S.",
    photo: "titus",
  },
  {
    id: "george",
    name: "George L. Costanza",
    email: "costanza@vandelay.com",
    lastActivity: "Jun 11",
    firstCall: "5/1/2020",
    at: day(5, 1),
    status: "New",
    company: "Vandelay Industries",
    owner: "John D.",
    photo: "george",
    title: "Architect",
  },
  {
    // (No card on the file's board: his owner is made up.)
    id: "woody",
    name: "Woody Boyd",
    email: "woody@cheers.com",
    lastActivity: "April 23",
    firstCall: "3/15/2020",
    at: day(3, 15),
    status: "New",
    company: "Pawnee Department of Parks",
    owner: "Liz L.",
  },
  {
    // (No card on the file's board: his owner is made up.)
    id: "john",
    name: "John F. Donaghy",
    email: "donaghy@30r.com",
    lastActivity: "April 9",
    firstCall: "3/1/2020",
    at: day(3, 1),
    status: "New",
    company: "Pawnee Department of Parks",
    owner: "Kimmy S.",
  },
  {
    id: "dennis",
    name: "Dennis Duffy",
    email: "dduffy@gmail.com",
    lastActivity: "June 10",
    firstCall: "2/22/2020",
    at: day(2, 22),
    status: "Working",
    company: "",
    owner: "Liz L.",
    photo: "dennis",
  },
  {
    id: "donna",
    name: "Donna Marie Meagle",
    email: "donna@parks.gov",
    lastActivity: "June 10",
    firstCall: "2/12/2020",
    at: day(2, 12),
    status: "Working",
    company: "Department of Parks and Recreation",
    owner: "John D.",
    photo: "donna",
  },
  {
    id: "brad",
    name: "Brad Williams",
    email: "brad@yahoo.com",
    lastActivity: "April 12",
    firstCall: "2/3/2020",
    at: day(2, 3),
    status: "Working",
    company: "Pawnee Department of Parks",
    owner: "Liz L.",
    photo: "brad",
  },
  {
    id: "max",
    name: "Max Blum",
    email: "maxb@aol.com",
    lastActivity: "April 1",
    firstCall: "2/1/2020",
    at: day(2, 1),
    status: "Follow-up",
    company: "Acme Corp.",
    owner: "John D.",
    photo: "max",
  },
]

export const OPPORTUNITIES = [
  ["Support Team", "$10,000"],
  ["Engineering Team", "$40,000"],
  ["Engineering Team", "$40,000"],
]

export const INTERCOMS = [
  ["Question about creating a bill", "Open, Last reply: Jun 15"],
  ["Pricing question so that I can plan", "Closed"],
  ["Hello", "Closed"],
  ["Quick question", "Closed"],
  ["Hi there, wondering if I can", "Closed"],
]

export const DOCUMENTS = [
  ["1535sjd.pdf", "Agreements", "06/01/2020"],
  ["1535sjd.pdf", "Legal", "06/02/2020"],
  ["1535sjd.pdf", "Invoice", "05/12/2020"],
  ["1535sjd.pdf", "Agreements", "05/12/2020"],
  ["1535sjd.pdf", "Agreements", "03/13/2020"],
  ["1535sjd.pdf", "Agreements", "03/01/2020"],
]

export const ACTIONS = [
  "Make opportunity",
  "Disqualify",
  "Reassign",
  "Send to partner",
]

/**
 * My Apps: an app's name, and its emoji in `public/work/internal/emoji/`.
 * The file draws one app, Customers. The others are named on its My Apps
 * page and nothing more, so what each opens to is worked out, for the app
 * switcher to have somewhere to go (Leo, 2026-12-03: "create the top
 * center quick app switcher dropdown, the idea is people can quickly switch
 * between all their internal tools"): a Home of the file's own panels and
 * two-line items, with made-up pages and records.
 */
export type App = {
  id: string
  name: string
  emoji: string
  pages?: Array<string>
  panels?: Array<{ title: string; items: Array<[name: string, line: string]> }>
}

export const APPS: Array<App> = [
  { id: "customers", name: "Customers", emoji: "banknote" },
  {
    id: "expenses",
    name: "Expenses",
    emoji: "airplane",
    pages: ["Reports", "Receipts", "Approvals"],
    panels: [
      {
        title: "Awaiting Approval",
        items: [
          ["Flight to Indianapolis", "$412.00"],
          ["Team dinner", "$186.40"],
          ["Conference pass", "$899.00"],
        ],
      },
      {
        title: "Recently Paid",
        items: [
          ["Office supplies", "$64.12"],
          ["Rideshare", "$23.50"],
        ],
      },
    ],
  },
  {
    id: "documents",
    name: "Document Approval",
    emoji: "file-folder",
    pages: ["Inbox", "Approved", "Rejected"],
    panels: [
      {
        title: "Needs Your Review",
        items: [
          ["1535sjd.pdf", "Agreements"],
          ["Vendor contract", "Legal"],
          ["Q2 invoice", "Invoice"],
        ],
      },
      {
        title: "Recently Approved",
        items: [
          ["Office lease", "Legal"],
          ["Partner agreement", "Agreements"],
        ],
      },
    ],
  },
  {
    id: "rides",
    name: "Scheduled Rides",
    emoji: "rv",
    pages: ["Today", "Drivers", "Riders"],
    panels: [
      {
        title: "Today",
        items: [
          ["Airport pickup", "9:30 AM"],
          ["Client visit", "1:00 PM"],
          ["Evening shuttle", "6:15 PM"],
        ],
      },
      {
        title: "Unassigned",
        items: [["Warehouse run", "Tomorrow, 8:00 AM"]],
      },
    ],
  },
]
