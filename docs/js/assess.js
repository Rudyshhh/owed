// One answer for everybody: the form, the assistant and other sites' agents all call assess().
import { readClaim, EVENTS, CAUSES } from "./claim.js";
import { LAWS } from "./laws/index.js";

const SYMBOL = { EUR: "€", GBP: "£", INR: "₹", USD: "$", CAD: "CA$" };
export const money = (amount, currency) => `${SYMBOL[currency] || `${currency} `}${Number(amount).toLocaleString(currency === "INR" ? "en-IN" : "en")}`;

/**
 * Work out what is owed under every law that covers the flight.
 *
 * Returns {ok: false, field, reason} for answers that cannot be used. Otherwise {ok: true, trip, laws, best}:
 * `laws` holds one entry per law that applies, strongest first, and `notApplied` says why the others do not.
 * The laws do not add up: a passenger picks one, so `best` points at a single law.
 */
export function assess(raw, airports) {
  const read = readClaim(raw || {}, airports);
  if (!read.ok) return read;
  const c = read.claim, laws = [], notApplied = [];
  for (const law of LAWS) {
    const scope = law.covers(c);
    if (!scope.applies) { notApplied.push({ id: law.id, name: law.name, why: scope.why }); continue; }
    const found = law.assess(c), cash = found.items.filter((i) => i.kind === "cash" && i.amount > 0 && i.status !== "not due");
    laws.push({ id: law.id, name: law.name, short: law.short, checked: law.checked, why: scope.why, certain: scope.certain !== false, ...found, cash: cash.length ? { amount: cash[0].amount, currency: cash[0].currency, upTo: Boolean(cash[0].upTo), status: cash[0].status, text: `${cash[0].upTo ? "up to " : ""}${money(cash[0].amount, cash[0].currency)}` } : null });
  }
  // strongest first: money that is clearly due, then money that may be, then other rights
  const weight = (l) => (l.cash ? (l.cash.status === "due" ? 4 : 2) + (l.certain ? 1 : 0) + worth(l.cash) / 1e5 : l.items.some((i) => i.status === "due") ? 0.5 : 0);
  laws.sort((a, b) => weight(b) - weight(a));
  return {
    ok: true,
    trip: { from: c.from.iata, fromCity: c.from.city, to: c.to.iata, toCity: c.to.city, km: c.km, event: EVENTS[c.event], cause: CAUSES[c.cause].label, flightHours: c.flightHours, flightHoursGuessed: c.flightHoursGuessed },
    laws, notApplied, best: laws[0]?.id ?? null, claim: c,
    disclaimer: "General information about published rules, not legal advice.",
  };
}
// only to put laws in order, never shown: rough worth in euros
const worth = ({ amount, currency }) => amount * ({ EUR: 1, GBP: 1.15, USD: 0.88, CAD: 0.62, INR: 0.0098 }[currency] || 1);
