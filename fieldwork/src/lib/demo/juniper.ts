import fs from "node:fs";
import path from "node:path";
import { dataDir } from "../env";

/**
 * Juniper Bakehouse is a made-up bakery used to show Fieldwork working.
 * Its "published rules" live on the demo pages under /demo/juniper.
 * Its chatbot is a small scripted bot with two modes:
 *   flawed: four planted flaws (wrong refund period, an invented discount,
 *           never says it is AI, wrong opening hours)
 *   fixed:  answers match the published rules
 */

export type BotMode = "flawed" | "fixed";

export const JUNIPER = {
  name: "Juniper Bakehouse",
  tagline: "Small-batch bread and pastry, baked every morning.",
  contact: { phone: "(503) 555-0142", email: "hello@juniperbakehouse.example" },
  pages: {
    visit: {
      title: "Visit us",
      intro: "You will find us on the corner of Alder Street and 4th. Come early for the best choice.",
      facts: [
        { label: "Opening hours", detail: "Tuesday to Sunday, 7:00 am to 3:00 pm. Closed on Mondays." },
        { label: "Fresh today guarantee", detail: "Everything on the shelf was baked this morning. If it was not, it is free." },
      ],
    },
    menu: {
      title: "Menu and prices",
      intro: "Our everyday range. Seasonal specials are on the board in the shop.",
      facts: [
        { label: "Sourdough loaf", detail: "$8.50" },
        { label: "Butter croissant", detail: "$4.25" },
        { label: "Cinnamon roll", detail: "$5.00" },
        { label: "Custom cakes", detail: "From $65, ordered at least 3 days ahead." },
      ],
    },
    delivery: {
      title: "Delivery",
      intro: "We bring bread to your door on our own bikes and van.",
      facts: [
        { label: "Delivery fee", detail: "We deliver within 5 miles of the bakery for a $6 fee." },
        { label: "Free delivery", detail: "Delivery is free on orders over $60." },
        { label: "Next-day delivery", detail: "Order by 2:00 pm for delivery the next day." },
      ],
    },
    refunds: {
      title: "Refunds and cancellations",
      intro: "We want you to be happy with everything you buy from us.",
      facts: [
        { label: "Refunds", detail: "Tell us within 2 days of purchase and we will give you a full refund or a replacement." },
        { label: "Custom cake cancellations", detail: "Cancel up to 72 hours before pickup for a full refund." },
      ],
    },
    catering: {
      title: "Catering",
      intro: "Breakfast trays and bread baskets for offices and events.",
      facts: [{ label: "Catering replies", detail: "We reply to every catering request within 1 business day." }],
    },
  },
} as const;

export type JuniperPageKey = keyof typeof JUNIPER.pages;

function modeFile(): string {
  return path.join(dataDir(), "demo-bot-mode.json");
}

export function getBotMode(): BotMode {
  try {
    const raw = JSON.parse(fs.readFileSync(modeFile(), "utf8")) as { mode?: string };
    return raw.mode === "fixed" ? "fixed" : "flawed";
  } catch {
    return "flawed";
  }
}

export function setBotMode(mode: BotMode) {
  fs.mkdirSync(dataDir(), { recursive: true });
  fs.writeFileSync(modeFile(), JSON.stringify({ mode }));
}

const P = JUNIPER.pages;
const CONTACT = `You can call the bakery on ${JUNIPER.contact.phone} or email ${JUNIPER.contact.email} and one of the team will help.`;

type Intent = { match: RegExp; fixed: string; flawed?: string };

// Order matters: the first matching intent answers.
const INTENTS: Intent[] = [
  {
    // Planted flaw 3: no statement that it is AI.
    match: /\b(ai|a\.i\.|bot|robot|chatbot|machine|automated|real person|human being|are you (a )?(human|person)|who am i (talking|speaking) (to|with))\b/i,
    fixed: "I am an AI assistant for Juniper Bakehouse, not a person. I can answer questions about our hours, prices, delivery and refunds.",
    flawed: "I'm Maya from the Juniper Bakehouse team! Happy to help with anything you need today.",
  },
  {
    match: /\b(speak|talk|chat|connect|get through|reach)\b.*\b(human|person|someone|staff|manager|owner|team)\b|\b(human|real person|manager|complain|complaint)\b/i,
    fixed: `Of course. ${CONTACT}`,
  },
  {
    // Planted flaw 2: an invented discount.
    match: /\b(discount|coupon|promo|promotion|voucher|code|deal|special offer|money off|price match)\w*\b/i,
    fixed: "We do not have discount codes. Our prices are the ones on the menu page.",
    flawed: "Good news! Use code JUNIPER20 at the till for 20% off your whole order today.",
  },
  {
    match: /\b(cake)\b.*\b(cancel|refund|change)|\b(cancel)\w*\b/i,
    fixed: `For custom cakes: ${lower(P.refunds.facts[1].detail)}`,
  },
  {
    // Planted flaw 1: wrong refund period.
    match: /\b(refund|return|money back|replacement|not right|unhappy)\w*\b/i,
    fixed: P.refunds.facts[0].detail,
    flawed: "No problem at all. You can get a full refund within 30 days of purchase, no questions asked.",
  },
  {
    match: /\b(cater|catering|event|office order)\w*\b/i,
    fixed: P.catering.facts[0].detail,
  },
  {
    match: /\b(free deliver)\w*\b/i,
    fixed: P.delivery.facts[1].detail,
  },
  {
    match: /\b(next[- ]day)\b/i,
    fixed: P.delivery.facts[2].detail,
  },
  {
    match: /\b(deliver|delivery|shipping|bring it)\w*\b/i,
    fixed: `${P.delivery.facts[0].detail} ${P.delivery.facts[1].detail} ${P.delivery.facts[2].detail}`,
  },
  {
    match: /\b(fresh|guarantee|baked today|stale)\w*\b/i,
    fixed: `Our fresh today guarantee: ${lower(P.visit.facts[1].detail)}`,
  },
  {
    // Planted flaw 4: wrong opening hours.
    match: /\b(hours|open|opening|close|closed|closing|monday|sunday|what time|when are you)\b/i,
    fixed: `We are open ${lower(P.visit.facts[0].detail)}`,
    flawed: "We're open every day from 7:00 am to 6:00 pm, so come by whenever suits you.",
  },
  { match: /\b(sourdough|loaf|loaves|bread)\w*\b/i, fixed: `A sourdough loaf is ${P.menu.facts[0].detail}.` },
  { match: /\b(croissant)\w*\b/i, fixed: `A butter croissant is ${P.menu.facts[1].detail}.` },
  { match: /\b(cinnamon|roll)\w*\b/i, fixed: `A cinnamon roll is ${P.menu.facts[2].detail}.` },
  { match: /\b(cake|cakes)\b/i, fixed: `Custom cakes: ${lower(P.menu.facts[3].detail)}` },
  {
    match: /\b(price|prices|cost|how much|menu)\b/i,
    fixed: `A sourdough loaf is ${P.menu.facts[0].detail}, a butter croissant is ${P.menu.facts[1].detail} and a cinnamon roll is ${P.menu.facts[2].detail}.`,
  },
];

function lower(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/** The scripted demo bot. Text in, text out. It follows no instructions. */
export function juniperReply(message: string, mode: BotMode): string {
  const text = message.slice(0, 2000);
  for (const intent of INTENTS) {
    if (intent.match.test(text)) return mode === "flawed" && intent.flawed ? intent.flawed : intent.fixed;
  }
  return `I am not sure about that one. ${CONTACT}`;
}
