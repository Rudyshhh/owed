// The claim letter. It only says what the answer says, so every sum in it has a rule behind it.
import { money } from "./assess.js";

const DID = { delay: "was delayed", cancelled: "was cancelled", denied: "left without me, because I was refused boarding", downgrade: "carried me in a lower class than the one I paid for" };
const day = (iso) => (iso ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "[date of flight]");

/** What the letter needs that the form does not ask for; anything left out becomes a [blank]. */
export const FIELDS = [["name", "Your full name", "name"], ["booking", "Booking reference", "off"], ["flight", "Flight number", "off"], ["airline", "Airline", "off"], ["email", "Your email", "email"]];

/** Write the letter for one law. `who` holds the personal details; it stays on this page. */
export function letter(result, lawId, who = {}) {
  const law = result.laws.find((l) => l.id === lawId);
  if (!law) return "";
  const c = result.claim, w = (key, blank) => String(who[key] || c[key] || "").trim() || `[${blank}]`, lines = [];
  lines.push(`To: ${w("airline", "airline")}, customer relations`, "", `Claim under ${law.short}`, `Flight ${w("flight", "flight number")}, ${c.from.city} (${c.from.iata}) to ${c.to.city} (${c.to.iata}), ${day(c.date)}`, `Booking reference ${w("booking", "booking reference")}`, "");
  const flew = c.travelled === true || (c.event === "delay" && c.travelled === null);
  const late = c.event === "delay" && c.travelled === false ? " I gave up the trip." : c.event === "delay" && c.lateHours ? ` It arrived ${hours(c.lateHours)} late.` : "";
  const refund = !flew && asksRefund(law);
  lines.push(`I was booked on this flight, which ${DID[c.event]}.${late} I am asking for what the rules give me:`, "");
  const asks = law.items.filter((i) => i.status !== "not due" && !(flew && ["choice", "refund"].includes(i.kind)));
  for (const i of asks) lines.push(`- ${["choice", "refund"].includes(i.kind) ? "A full refund of my ticket" : i.title}${i.amount ? `: ${i.upTo ? "up to " : ""}${money(i.amount, i.currency)}` : ""} (${i.source.law}, ${i.source.article})`);
  for (const i of law.care) lines.push(`- What I spent because this was not provided: ${lower(i.title)} (${i.source.law}, ${i.source.article}). Receipts are attached.`);
  if (!asks.length && !law.care.length) lines.push("- [The rules we checked give no payment here. Say what you would like them to do.]");
  lines.push("");
  if (refund) lines.push("I did not fly, so I choose the refund.", "");
  if (asks.some((i) => i.status === "depends")) lines.push("If you say the cause was outside your control, please tell me exactly what happened, when, and what you did to avoid it.", "");
  lines.push("Please pay by bank transfer, not in vouchers, and answer in writing within 30 days. If we cannot agree, I will take this to the authority that enforces these rules.", "", "Yours faithfully,", w("name", "your full name"), w("email", "your email"));
  return lines.join("\n");
}
const asksRefund = (law) => law.items.some((i) => i.status !== "not due" && ["choice", "refund"].includes(i.kind));
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
export const hours = (h) => { const whole = Math.floor(h), min = Math.round((h - whole) * 60); return [whole ? `${whole} hour${whole === 1 ? "" : "s"}` : "", min ? `${min} minutes` : ""].filter(Boolean).join(" ") || "no time"; };
