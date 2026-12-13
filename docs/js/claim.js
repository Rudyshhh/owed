// What somebody tells us about their flight, checked and filled in. Every law reads this one shape.
import { distanceKm } from "./airports.js";

export const EVENTS = { delay: "It was late", cancelled: "It was cancelled", denied: "They would not let me board", downgrade: "They moved me to a lower class" };
export const CARRIERS = { eu: "An airline based in the EU, Iceland, Norway or Switzerland", uk: "A UK airline", in: "An Indian airline", us: "A US airline", ca: "A large Canadian airline", "ca-small": "A small Canadian airline", other: "An airline from anywhere else" };
// `control`: does the airline answer for it? yes, no, or depends
export const CAUSES = {
  technical: { label: "A fault with the aircraft", control: "yes" }, crew: { label: "Crew late, missing or out of hours", control: "yes" }, ops: { label: "Late incoming aircraft, scheduling, “operational reasons”", control: "yes" }, overbooked: { label: "Too many people booked", control: "yes" },
  "own-strike": { label: "A strike by the airline’s own staff", control: "depends" }, "other-strike": { label: "A strike by somebody else (airport, air traffic control)", control: "no" },
  weather: { label: "Weather", control: "no" }, atc: { label: "Air traffic control or a closed airport", control: "no" }, bird: { label: "A bird strike", control: "no" }, security: { label: "Security, or a medical emergency on board", control: "no" }, unknown: { label: "They did not say", control: "depends" },
};
export const NOTICE = { "14+": "14 days or more before", "7-14": "7 to 14 days before", "1-7": "1 to 7 days before", "under-1": "In the last 24 hours, or at the airport" };
const num = (v, lo, hi) => (v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? null : Math.min(hi, Math.max(lo, Number(v))));
const oneOf = (v, set, fallback) => (v in set ? v : fallback);

/** Turn raw answers into a claim, or say what is wrong with them: {ok: true, claim} or {ok: false, field, reason}. */
export function readClaim(raw, airports) {
  const from = airports.get(raw.from), to = airports.get(raw.to);
  if (!from) return { ok: false, field: "from", reason: raw.from ? `No airport with the code ${String(raw.from).toUpperCase()}.` : "Say where the journey started, as a three-letter airport code." };
  if (!to) return { ok: false, field: "to", reason: raw.to ? `No airport with the code ${String(raw.to).toUpperCase()}.` : "Say where the journey was meant to end, as a three-letter airport code." };
  if (from === to) return { ok: false, field: "to", reason: "The journey has to end somewhere else." };
  if (!(raw.event in EVENTS)) return { ok: false, field: "event", reason: `Say what happened: ${Object.keys(EVENTS).join(", ")}.` };
  const km = distanceKm(from, to), hours = num(raw.flightHours, 0.2, 24);
  return {
    ok: true,
    claim: {
      from, to, km, event: raw.event, carrier: oneOf(raw.carrier, CARRIERS, "other"), carrierKnown: raw.carrier in CARRIERS, cause: oneOf(raw.cause, CAUSES, "unknown"),
      // scheduled time in the air, gate to gate; worked out from the distance when nobody says
      flightHours: hours ?? Math.round((km / 780 + 0.6) * 10) / 10, flightHoursGuessed: hours === null,
      lateHours: num(raw.lateHours, 0, 240), noticeGiven: oneOf(raw.noticeGiven, NOTICE, null), offered: raw.offered === true || raw.offered === "yes" ? true : raw.offered === false || raw.offered === "no" ? false : null,
      leftEarlierHours: num(raw.leftEarlierHours, 0, 240), replacementWaitHours: num(raw.replacementWaitHours, 0, 240), travelled: raw.travelled === false || raw.travelled === "no" ? false : raw.travelled === true || raw.travelled === "yes" ? true : null,
      nightDeparture: raw.nightDeparture === true || raw.nightDeparture === "yes", volunteered: raw.volunteered === true || raw.volunteered === "yes", gaveContact: !(raw.gaveContact === false || raw.gaveContact === "no"),
      fare: num(raw.fare, 0, 1e7), fareCurrency: /^[A-Z]{3}$/.test(raw.fareCurrency || "") ? raw.fareCurrency : null, airline: String(raw.airline || "").trim().slice(0, 80), flight: String(raw.flight || "").trim().toUpperCase().slice(0, 10), date: /^\d{4}-\d{2}-\d{2}$/.test(raw.date || "") ? raw.date : null,
    },
  };
}
export const inside = (code, set) => set.has(code);
export const control = (claim) => CAUSES[claim.cause].control;
