import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { Airports } from "../docs/js/airports.js"; import { assess } from "../docs/js/assess.js"; import { letter } from "../docs/js/letter.js"; import { EVENTS, CARRIERS, CAUSES, NOTICE } from "../docs/js/claim.js";
const airports = new Airports(JSON.parse(readFileSync(new URL("../docs/data/airports.json", import.meta.url), "utf8")));
const ask = (from, to, o) => assess({ from, to, cause: "crew", carrier: "eu", ...o }, airports), get = (r, id) => r.laws.find((l) => l.id === id), cash = (r, id) => get(r, id)?.cash?.amount ?? null, ids = (r) => r.laws.map((l) => l.id).sort().join();
const late = (h, o = {}) => ({ event: "delay", lateHours: h, ...o });
test("who is covered", () => {
  assert.equal(ids(ask("CDG", "JFK", late(5, { carrier: "us" }))), "eu,us"); assert.equal(ids(ask("JFK", "CDG", late(5, { carrier: "us" }))), "us"); assert.equal(ids(ask("JFK", "CDG", late(5))), "eu,us");
  assert.equal(ids(ask("LHR", "CDG", late(5, { carrier: "eu" }))), "eu,uk"); assert.equal(ids(ask("LHR", "CDG", late(5, { carrier: "uk" }))), "uk"); assert.equal(ids(ask("DEL", "LHR", late(5, { carrier: "in" }))), "india"); assert.equal(ids(ask("DEL", "LHR", late(5, { carrier: "uk" }))), "india,uk"); assert.equal(ids(ask("SIN", "SYD", late(5, { carrier: "other" }))), "");
});
test("EU delay: distance bands, three hours, half from 3 to 4 hours on long journeys", () => {
  assert.equal(cash(ask("CDG", "FRA", late(3)), "eu"), 250); assert.equal(cash(ask("CDG", "FRA", late(2.9)), "eu"), null); assert.equal(cash(ask("CDG", "ATH", late(3)), "eu"), 400); assert.equal(cash(ask("CDG", "JFK", late(3.5)), "eu"), 300); assert.equal(cash(ask("CDG", "JFK", late(4)), "eu"), 600);
  assert.equal(cash(ask("HEL", "TFS", late(3.5)), "eu"), 400, "inside the EU the top band never applies");
});
test("EU causes: weather no, own staff on strike yes, unknown depends", () => { assert.equal(cash(ask("CDG", "FRA", late(5, { cause: "weather" })), "eu"), null); assert.equal(get(ask("CDG", "FRA", late(5, { cause: "own-strike" })), "eu").cash.status, "due"); assert.equal(get(ask("CDG", "FRA", late(5, { cause: "unknown" })), "eu").cash.status, "depends"); assert.ok(get(ask("CDG", "FRA", late(5, { cause: "weather" })), "eu").care.length > 0, "care is owed even then"); });
test("EU cancellation: notice, close replacements, halving", () => {
  const c = (o) => cash(ask("CDG", "FRA", { event: "cancelled", ...o }), "eu");
  assert.equal(c({ noticeGiven: "14+" }), null); assert.equal(c({ noticeGiven: "7-14", travelled: false }), 250); assert.equal(c({ noticeGiven: "7-14", travelled: true, lateHours: 3.5 }), null); assert.equal(c({ noticeGiven: "7-14", travelled: true, lateHours: 3.5, leftEarlierHours: 3 }), 250); assert.equal(c({ noticeGiven: "1-7", travelled: true, lateHours: 1.5 }), null); assert.equal(c({ noticeGiven: "1-7", travelled: true, lateHours: 2 }), 125); assert.equal(c({ noticeGiven: "1-7", travelled: true, lateHours: 3 }), 250);
});
test("EU bumping is owed whatever the cause, and downgrades by distance", () => { assert.equal(cash(ask("CDG", "JFK", { event: "denied", cause: "weather" }), "eu"), 600); assert.equal(cash(ask("CDG", "JFK", { event: "denied", volunteered: true }), "eu"), null); assert.equal(get(ask("CDG", "JFK", { event: "downgrade" }), "eu").items[0].percent, 75); assert.equal(get(ask("CDG", "ATH", { event: "downgrade", fare: 200, fareCurrency: "EUR" }), "eu").items[0].amount, 100); });
test("UK sums", () => { assert.equal(cash(ask("LHR", "CDG", late(3)), "uk"), 220); assert.equal(cash(ask("LHR", "ATH", late(3)), "uk"), 350); assert.equal(cash(ask("LHR", "JFK", late(3.5)), "uk"), 260); assert.equal(cash(ask("LHR", "JFK", late(5)), "uk"), 520); assert.equal(get(ask("LHR", "JFK", late(5, { cause: "own-strike" })), "uk").cash.status, "depends"); });
test("US: refunds at 3 and 6 hours, never cash for a delay", () => { const r = (a, b, h) => get(ask(a, b, late(h, { carrier: "us" })), "us").items.find((i) => i.kind === "refund").status; assert.equal(r("JFK", "LAX", 3), "due"); assert.equal(r("JFK", "LAX", 2.9), "not due"); assert.equal(r("JFK", "CDG", 5), "not due"); assert.equal(r("JFK", "CDG", 6), "due"); assert.equal(cash(ask("JFK", "LAX", late(20, { carrier: "us" })), "us"), null); });
test("US bumping", () => { const b = (a, z, o) => cash(ask(a, z, { event: "denied", carrier: "us", travelled: true, ...o }), "us"); assert.equal(b("JFK", "LAX", { lateHours: 1 }), null); assert.equal(b("JFK", "LAX", { lateHours: 1.5 }), 1075); assert.equal(b("JFK", "LAX", { lateHours: 2 }), 2150); assert.equal(b("JFK", "LHR", { lateHours: 3 }), 1075); assert.equal(b("JFK", "LHR", { lateHours: 4 }), 2150); assert.equal(b("JFK", "LAX", { lateHours: 3, fare: 200, fareCurrency: "USD" }), 800); assert.equal(b("JFK", "LAX", { lateHours: 3, fare: 900, fareCurrency: "USD" }), 2150); assert.equal(get(ask("LHR", "JFK", { event: "denied", carrier: "us" }), "us"), undefined); });
test("Canada", () => { const y = (o) => cash(ask("YYZ", "YVR", { carrier: "ca", ...o }), "canada"); assert.equal(y(late(2.9)), null); assert.equal(y(late(3)), 400); assert.equal(y(late(6)), 700); assert.equal(y(late(9)), 1000); assert.equal(y(late(9, { carrier: "ca-small" })), 500); assert.equal(y(late(9, { cause: "own-strike" })), null); assert.equal(get(ask("YYZ", "YVR", late(9, { carrier: "ca", cause: "technical" })), "canada").cash.status, "depends"); assert.equal(y({ event: "cancelled", noticeGiven: "14+" }), null); assert.equal(y({ event: "cancelled", noticeGiven: "1-7", travelled: false }), 400); assert.equal(y({ event: "denied", lateHours: 5, travelled: true, carrier: "ca-small" }), 900); assert.equal(y({ event: "denied", lateHours: 9, travelled: true }), 2400); });
test("the strongest law comes first", () => { assert.equal(ask("CDG", "YYZ", late(5, { carrier: "ca" })).best, "eu"); assert.equal(ask("DEL", "LHR", late(5, { carrier: "uk" })).best, "uk"); });
test("every combination gives a whole answer and a letter with sums that match it", () => {
  let n = 0;
  for (const [a, b] of [["CDG", "JFK"], ["LHR", "DEL"], ["DEL", "BOM"], ["YYZ", "CDG"], ["JFK", "LAX"], ["SIN", "SYD"]]) for (const event in EVENTS) for (const carrier in CARRIERS) for (const cause in CAUSES) for (const noticeGiven of event === "cancelled" ? [...Object.keys(NOTICE), undefined] : [undefined]) for (const travelled of [true, false, undefined]) for (const lateHours of [undefined, 0, 3.5, 10]) {
    const r = ask(a, b, { event, carrier, cause, noticeGiven, travelled, lateHours }); assert.ok(r.ok); n += 1;
    for (const l of r.laws) {
      assert.ok(l.items.length + l.notes.length > 0); const text = letter(r, l.id, { name: "A. Passenger" });
      for (const i of l.items) { assert.ok(["due", "not due", "depends"].includes(i.status)); assert.ok(i.why && i.title && i.source?.url?.startsWith("https://") && i.source.article, `${l.id} ${i.title}`); assert.ok(i.amount === undefined || Number.isFinite(i.amount)); }
      for (const i of l.care) assert.ok(i.why && i.source?.url);
      assert.doesNotMatch(JSON.stringify(l) + text, /undefined|NaN|\bnull hours/); if (!l.cash) assert.doesNotMatch(text, /- Compensation/);
    }
  }
  assert.ok(n > 10000);
});
