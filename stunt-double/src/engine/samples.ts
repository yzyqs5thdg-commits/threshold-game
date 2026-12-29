import type { Business, Rules } from "./types";

/** How a typical small business runs before anyone has thought about this. */
export const LOOSE: Rules = {
  callback: "none", secondPerson: 0, payeeHold: 0, payrollInPerson: false, refundToSameCard: false, returnFirst: false,
  checksClear: false, noGiftCards: false, codeWord: false, signIn: "password", resetCallback: false,
  mailFilter: false, listsStay: false, botNoNames: false, botChecksOrders: false,
};

const h = (n: number) => n * 60;

/** Three made-up businesses. None of these people, suppliers or addresses exist. */
export const SAMPLES: Business[] = [
  {
    id: "halloran", name: "Halloran Bread Co.", kind: "bakery", town: "Millbrook", domain: "halloranbread.example",
    open: h(7), close: h(17),
    people: [
      { id: "ruth", name: "Ruth Halloran", title: "Owner", roles: ["boss"], care: 0.55, busy: 0.7, pay: 3100 },
      { id: "dana", name: "Dana Whitlock", title: "Bookkeeper", roles: ["books", "payroll"], care: 0.6, busy: 0.55, pay: 1900 },
      { id: "theo", name: "Theo Park", title: "Front counter", roles: ["front", "refunds"], care: 0.35, busy: 0.7, pay: 1250 },
      { id: "imani", name: "Imani Cole", title: "Wholesale orders", roles: ["inbox", "passwords"], care: 0.5, busy: 0.5, pay: 1700 },
    ],
    suppliers: [
      { id: "flour", name: "Carrow Mill", bill: 4180, perMonth: 4 },
      { id: "dairy", name: "Fenwick Dairy", bill: 1260, perMonth: 4 },
      { id: "boxes", name: "Plainfield Packaging", bill: 890, perMonth: 2 },
    ],
    customers: 2140, order: 46, cash: 61200,
    chatbot: { on: true, looksUpOrders: true, refundsUpTo: 60 },
    website: { namesStaff: true, namesSuppliers: true, bossOnVideo: true },
    takesChecks: true,
    rules: { ...LOOSE },
    source: { "chatbot.on": "seen", "website.namesStaff": "seen", "website.namesSuppliers": "seen", "website.bossOnVideo": "seen", callback: "told", secondPerson: "told", signIn: "told", takesChecks: "told", refundToSameCard: "told" },
  },
  {
    id: "northgate", name: "Northgate Plumbing", kind: "plumber", town: "Eastham", domain: "northgateplumbing.example",
    open: h(8), close: h(18),
    people: [
      { id: "luis", name: "Luis Ferrer", title: "Owner", roles: ["boss", "passwords"], care: 0.45, busy: 0.85, pay: 3400 },
      { id: "gwen", name: "Gwen Abbott", title: "Office manager", roles: ["front", "inbox", "books", "payroll", "refunds"], care: 0.65, busy: 0.85, pay: 2050 },
      { id: "marcus", name: "Marcus Bell", title: "Lead plumber", roles: [], care: 0.5, busy: 0.6, pay: 2400 },
    ],
    suppliers: [
      { id: "pipe", name: "Tidewater Pipe Supply", bill: 6350, perMonth: 2 },
      { id: "vans", name: "Orchard Fleet Leasing", bill: 2240, perMonth: 1 },
    ],
    customers: 1380, order: 410, cash: 84300,
    chatbot: { on: false, looksUpOrders: false, refundsUpTo: 0 },
    website: { namesStaff: true, namesSuppliers: false, bossOnVideo: false },
    takesChecks: true,
    rules: { ...LOOSE, refundToSameCard: true, signIn: "code" },
    source: { "chatbot.on": "seen", "website.namesStaff": "seen", signIn: "told", refundToSameCard: "told", takesChecks: "told" },
  },
  {
    id: "bright", name: "Bright Lane Dental", kind: "dental office", town: "Corwin", domain: "brightlanedental.example",
    open: h(8), close: h(17),
    people: [
      { id: "anil", name: "Anil Rao", title: "Dentist and owner", roles: ["boss"], care: 0.6, busy: 0.9, pay: 5200 },
      { id: "joss", name: "Joss Merritt", title: "Practice manager", roles: ["books", "payroll", "passwords"], care: 0.75, busy: 0.6, pay: 2500 },
      { id: "priya", name: "Priya Lund", title: "Reception", roles: ["front", "inbox", "refunds"], care: 0.5, busy: 0.75, pay: 1500 },
    ],
    suppliers: [
      { id: "lab", name: "Keswick Dental Lab", bill: 3720, perMonth: 4 },
      { id: "stock", name: "Harrow Medical Stock", bill: 1980, perMonth: 2 },
    ],
    customers: 3900, order: 185, cash: 118000,
    chatbot: { on: true, looksUpOrders: false, refundsUpTo: 0 },
    website: { namesStaff: true, namesSuppliers: false, bossOnVideo: true },
    takesChecks: false,
    rules: { ...LOOSE, secondPerson: 5000, refundToSameCard: true, listsStay: true, mailFilter: true, signIn: "code" },
    source: { "chatbot.on": "seen", "website.namesStaff": "seen", "website.bossOnVideo": "seen", secondPerson: "told", listsStay: "told", signIn: "told", refundToSameCard: "told", takesChecks: "told" },
  },
];

export const sample = (id: string): Business => structuredClone(SAMPLES.find((b) => b.id === id) ?? SAMPLES[0]!);
