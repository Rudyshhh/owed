// What a program may ask this site, in one place. The page's assistant and other sites' agents share these words.
import { EVENTS, CARRIERS, CAUSES, NOTICE, readClaim } from "./claim.js";

const list = (o) => Object.entries(o).map(([k, v]) => `${k} = ${v.label || v}`).join("; ");
const code = (what) => ({ type: "string", minLength: 3, maxLength: 3, description: `${what}, as a three-letter airport code from website_find_airports or the visitor.` });
const hours = (description) => ({ type: "number", minimum: 0, maximum: 240, description });

/** The flight, as a program describes it. Leave out whatever the passenger did not say. */
export const CLAIM_SCHEMA = {
  type: "object", additionalProperties: false, required: ["from", "to", "event", "carrier"],
  properties: {
    from: code("Where the booking started"), to: code("Where the booking ended, not a stop on the way"),
    event: { type: "string", enum: Object.keys(EVENTS), description: list(EVENTS) },
    carrier: { type: "string", enum: Object.keys(CARRIERS), description: `Where the airline that flew the plane is based. ${list(CARRIERS)}` },
    cause: { type: "string", enum: Object.keys(CAUSES), description: `The reason the airline gave. ${list(CAUSES)}` },
    lateHours: hours("Hours late at the final airport. For a replacement flight, hours after the first planned arrival."),
    noticeGiven: { type: "string", enum: Object.keys(NOTICE), description: `Cancelled only: when they were told. ${list(NOTICE)}` },
    leftEarlierHours: hours("Cancelled only: hours the replacement left before the first planned departure."),
    replacementWaitHours: hours("Refused boarding only: hours from the first departure to the replacement's."),
    travelled: { type: "boolean", description: "Whether they flew in the end, on this flight or a replacement." },
    volunteered: { type: "boolean", description: "Refused boarding only: whether they agreed to give up the seat." },
    nightDeparture: { type: "boolean", description: "Delay only: whether it was due out between 8 pm and 3 am." },
    flightHours: { type: "number", minimum: 0.2, maximum: 24, description: "Planned hours in the air, if known. Otherwise worked out from the distance." },
    fare: { type: "number", minimum: 0, maximum: 10000000, description: "One-way fare paid, without extras." },
    fareCurrency: { type: "string", enum: ["INR", "EUR", "GBP", "USD", "CAD"], description: "Currency of the fare." },
    date: { type: "string", format: "date", description: "Date of the flight." },
  },
};
export const AIRPORT_SCHEMA = { type: "object", additionalProperties: false, required: ["text"], properties: { text: { type: "string", minLength: 2, maxLength: 60, description: "A city, an airport name or a code." } } };

const RULE = "Each law's `cash` is the sum per passenger; status due = owed, depends = owed unless the airline proves its excuse, not due = not owed. The laws do not add up: `best` is the strongest. Pass on the sum, the reason and the source link, and never a sum that is not in the result.";
export const WORDS = {
  find: "Find airports by city, name or code. Returns up to 8, with code, city and country. Call it first when the visitor names a city. If several could be meant, ask which.",
  check: `Work out what the law says is owed for one flight, without changing the page. ${RULE} Call it for "what if" questions, and to compare cases.`,
};

/** What somebody said about their flight, in plain words, so a visitor can check it before it goes on the form. */
export function describe(raw, airports) {
  const read = readClaim(raw, airports);
  if (!read.ok) return { refusal: read.reason };
  const c = read.claim, yes = (v) => (v ? "Yes" : "No");
  return {
    Journey: `${c.from.city} (${c.from.iata}) to ${c.to.city} (${c.to.iata})`, "What happened": EVENTS[c.event], Airline: CARRIERS[c.carrier], "Reason given": CAUSES[c.cause].label,
    ...(c.lateHours === null ? {} : { "Arrived late by": `${c.lateHours} hours` }), ...(c.noticeGiven ? { "Told you": NOTICE[c.noticeGiven] } : {}), ...(c.leftEarlierHours === null ? {} : { "New flight left earlier by": `${c.leftEarlierHours} hours` }), ...(c.replacementWaitHours === null ? {} : { "Wait for the next flight": `${c.replacementWaitHours} hours` }),
    ...(c.travelled === null ? {} : { "Flew in the end": yes(c.travelled) }), ...(c.volunteered ? { "Gave up the seat by agreement": "Yes" } : {}), ...(c.nightDeparture ? { "Due out between 8 pm and 3 am": "Yes" } : {}), ...(c.fare === null ? {} : { Fare: `${c.fare} ${c.fareCurrency || ""}`.trim() }), ...(c.date ? { Date: c.date } : {}),
  };
}

/** The answer, small enough to hand to a model: sources once each, no page furniture. */
export function brief(result) {
  if (!result.ok) return result;
  const source = (s) => (s ? `${s.law}, ${s.article} ${s.url}` : undefined);
  return {
    ok: true, ...(result.version === undefined ? {} : { version: result.version }), trip: { ...result.trip }, best: result.best,
    laws: result.laws.map((l) => ({ law: l.id, name: l.short, covers: l.why, cash: l.cash ? { sum: l.cash.text, status: l.cash.status } : "none", rights: l.items.map((i) => ({ what: i.title, status: i.status, ...(i.amount ? { amount: `${i.upTo ? "up to " : ""}${i.amount} ${i.currency}` } : {}), why: i.why, source: source(i.source) })), care: l.care.map((i) => `${i.title}. ${i.why} (${source(i.source)})`), notes: l.notes, payment: l.pay, ...(l.limit ? { timeLimit: l.limit } : {}), nextSteps: l.next.map((n) => [n.text, n.url || source(n.source)].filter(Boolean).join(" ")), rulesChecked: l.checked })),
    notCovered: result.notApplied.map((n) => `${n.name}: ${n.why}`), disclaimer: result.disclaimer,
  };
}
