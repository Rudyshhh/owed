// The page: the form, the three sheets, and one object (App.page) that the assistant uses too.
import { Airports, distanceKm } from "./airports.js";
import { EVENTS, CARRIERS, CAUSES, NOTICE } from "./claim.js";
import { assess, money } from "./assess.js";
import { letter, FIELDS } from "./letter.js";
import { LAWS } from "./laws/index.js";

const $ = (s, root = document) => root.querySelector(s);
const make = (tag, props = {}, ...kids) => { const { data, ...rest } = props, e = Object.assign(document.createElement(tag), rest); if (data) Object.assign(e.dataset, data); e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false)); return e; };
const link = (source) => (source?.url ? make("a", { href: source.url, target: "_blank", rel: "noopener", textContent: `${source.law}${source.article ? `, ${source.article}` : ""}` }) : make("span", { textContent: source ? `${source.law}, ${source.article}` : "" }));

/** The questions that only matter for some events. */
const EXTRA = [
  { id: "lateHours", for: ["delay"], label: "How late did you get there, in hours", type: "number", min: 0, step: 0.25, hint: "Count to when the doors opened" },
  { id: "noticeGiven", for: ["cancelled"], label: "When did they tell you", type: "select", options: NOTICE, blank: "Choose" },
  { id: "travelled", for: ["delay", "cancelled", "denied"], label: "Did you fly with them in the end", type: "radio", options: { yes: "Yes", no: "No, I gave up the trip" } },
  { id: "replacementWaitHours", for: ["denied"], label: "How long after the first flight did the next one leave, in hours", type: "number", min: 0, step: 0.25 },
  { id: "leftEarlierHours", for: ["cancelled"], label: "If it left earlier than your first flight, by how many hours", type: "number", min: 0, step: 0.25 },
  { id: "lateHours2", as: "lateHours", for: ["cancelled", "denied"], label: "How much later did you arrive in the end, in hours", type: "number", min: 0, step: 0.25 },
  { id: "volunteered", for: ["denied"], label: "Did you agree to give up your seat", type: "radio", options: { no: "No", yes: "Yes, for something in return" } },
  { id: "fare", for: ["denied", "downgrade", "cancelled"], label: "What the one-way ticket cost, if you know", type: "fare" },
  { id: "nightDeparture", for: ["delay"], label: "Was it due out between 8 pm and 3 am", type: "radio", options: { no: "No", yes: "Yes" } },
  { id: "date", for: ["delay", "cancelled", "denied", "downgrade"], label: "Date of the flight", type: "date" },
];

export class App {
  /** The one page object. The form, the assistant and the tests go through it. */
  static page = null;

  static async start() {
    App.page = new App(await Airports.load());
    App.page.mount();
    return App.page;
  }

  constructor(airports) { this.airports = airports; this.answers = {}; this.result = null; this.chosen = null; this.version = 0; }

  // ---- what the assistant may do ----
  /** Everything on the page that is not personal: the answers, the result and which law the letter uses. */
  getState() { return { version: this.version, answers: { ...this.answers }, result: this.result ? publicResult(this.result) : null, letterUses: this.chosen }; }
  findAirports(text) { return this.airports.search(text).map(({ iata, name, city, country }) => ({ iata, name, city, country })); }
  /** Fill in the form and show the three sheets, exactly as if the visitor had done it. */
  workOut(answers) {
    const result = assess(answers, this.airports);
    if (!result.ok) return result;
    this.answers = { ...answers }; this.result = result; this.chosen = result.best; this.version += 1;
    if (this.mounted) { this.fillForm(); this.show(); }
    return { ok: true, version: this.version, ...publicResult(result) };
  }
  useLawForLetter(id) {
    if (!this.result?.laws.some((l) => l.id === id)) return { ok: false, field: "law", reason: "That law does not cover this flight." };
    this.chosen = id; this.version += 1; if (this.mounted) this.show(); return { ok: true, version: this.version, letterUses: id };
  }

  // ---- the form ----
  mount() {
    this.mounted = true; const form = $("#claim");
    for (const [value, label] of Object.entries(EVENTS)) $("#events").append(make("label", {}, make("input", { type: "radio", name: "event", value }), label));
    const fill = (sel, options, blank) => { if (blank) sel.append(make("option", { value: "", textContent: blank })); for (const [value, o] of Object.entries(options)) sel.append(make("option", { value, textContent: o.label || o })); };
    fill($("#carrier"), CARRIERS, "Choose"); fill($("#cause"), CAUSES); $("#cause").value = "unknown"; this.fill = fill;
    for (const id of ["from", "to"]) this.combo($(`#${id}`));
    form.addEventListener("change", (e) => { if (e.target.name === "event") this.extras(e.target.value); if (e.target.name === "travelled") this.hideUnflown(); });
    form.addEventListener("submit", (e) => { e.preventDefault(); this.submit(); });
    const base = new URL("./", location.href).href, rows = [["The agent’s address", `${base}owed`], ["Its manifest", `${base}agent-manifest.json`], ["Its definition", `${base}owed.network.json`]]; for (const [k, v] of rows) $("#addresses").append(make("dt", { textContent: k }), make("dd", {}, make("a", { href: v === rows[0][1] ? `${base}agent-manifest.json` : v, textContent: v })));
    $("#checked").textContent = `Rules last checked against the sources on ${new Date(`${LAWS.map((l) => l.checked).sort()[0]}T12:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`;
  }

  /** A box that suggests airports as you type. */
  combo(input) {
    const note = $(`#${input.id}-note`), list = make("ul", { className: "list", role: "listbox", id: `${input.id}-list`, hidden: true }); input.parentElement.append(list); let found = [], at = -1;
    Object.assign(input, { role: "combobox" }); input.setAttribute("aria-controls", list.id); input.setAttribute("aria-expanded", "false"); input.setAttribute("aria-autocomplete", "list");
    const close = () => { list.hidden = true; at = -1; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); }, mark = () => { [...list.children].forEach((li, i) => li.setAttribute("aria-selected", i === at)); if (at >= 0) { input.setAttribute("aria-activedescendant", list.children[at].id); list.children[at].scrollIntoView({ block: "nearest" }); } };
    const choose = (a) => { input.dataset.code = a.iata; input.value = `${a.iata} ${a.city}`; note.textContent = a.name; close(); this.distance(); };
    input.choose = choose;
    input.addEventListener("input", () => { delete input.dataset.code; note.textContent = ""; $("#km").textContent = ""; found = this.airports.search(input.value); list.replaceChildren(...found.map((a, i) => { const li = make("li", { role: "option", id: `${input.id}-o${i}` }, make("b", { textContent: a.iata }), make("div", {}, a.city || a.name, " ", make("span", { textContent: `${a.name}, ${a.country}` }))); li.addEventListener("mousedown", (e) => { e.preventDefault(); choose(a); }); return li; })); at = found.length ? 0 : -1; list.hidden = !found.length; input.setAttribute("aria-expanded", String(!list.hidden)); mark(); });
    input.addEventListener("keydown", (e) => { if (list.hidden) return; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length; mark(); } else if (e.key === "Enter" && at >= 0) { e.preventDefault(); choose(found[at]); } else if (e.key === "Escape") close(); });
    input.addEventListener("blur", () => { if (!input.dataset.code && input.value.trim()) { const [a] = this.airports.search(input.value); if (a) choose(a); else note.textContent = "We do not know that airport."; } close(); });
  }
  distance() { const a = this.airports.get($("#from").dataset.code), b = this.airports.get($("#to").dataset.code); $("#km").textContent = a && b && a !== b ? `${distanceKm(a, b).toLocaleString("en")} km in a straight line` : ""; }

  extras(event) {
    const box = $("#extra"); for (const e of document.querySelectorAll("[data-for]")) e.hidden = !e.dataset.for.split(" ").includes(event);
    box.replaceChildren(...EXTRA.filter((q) => q.for.includes(event)).map((q) => {
      if (q.type === "radio") return make("fieldset", { style: "margin:0" }, make("legend", { textContent: q.label }), make("div", { className: "radio" }, ...Object.entries(q.options).map(([value, label]) => make("label", {}, make("input", { type: "radio", name: q.as || q.id, value }), label))));
      if (q.type === "fare") { const cur = make("select", { name: "fareCurrency" }); cur.setAttribute("aria-label", "Currency"); for (const c of ["INR", "EUR", "GBP", "USD", "CAD"]) cur.append(make("option", { value: c, textContent: c })); return make("div", { className: "field" }, make("label", { htmlFor: "fare", textContent: q.label }), make("div", { style: "display:grid;grid-template-columns:6.5rem 1fr;gap:.5rem" }, cur, make("input", { id: "fare", name: "fare", type: "number", min: 0, step: "any", inputMode: "decimal" }))); }
      const field = q.type === "select" ? make("select", { id: q.id, name: q.as || q.id }) : make("input", { id: q.id, name: q.as || q.id, type: q.type, ...(q.type === "number" ? { min: q.min, step: q.step, inputMode: "decimal" } : {}) }); if (q.type === "select") this.fill(field, q.options, q.blank);
      return make("div", { className: "field" }, make("label", { htmlFor: q.id, textContent: q.label }), field, q.hint && make("p", { className: "note", textContent: q.hint }));
    }));
  }

  /** Somebody who gave up the trip has no arrival on another flight to tell us about. */
  hideUnflown() {
    const event = $("#events :checked")?.value, gone = event !== "delay" && $("#extra [name=travelled]:checked")?.value === "no";
    for (const id of ["leftEarlierHours", "lateHours2"]) { const f = $(`#${id}`); if (f) { f.closest(".field").hidden = gone; if (gone) f.value = ""; } }
  }

  submit() {
    const raw = Object.fromEntries([...new FormData($("#claim"))].filter(([, v]) => v !== "")); raw.from = $("#from").dataset.code || raw.from; raw.to = $("#to").dataset.code || raw.to; const error = $("#form-error");
    if (raw.event && !raw.carrier) { error.textContent = "Say who flew the plane. It decides which rules apply."; $("#carrier").focus(); return; }
    const done = this.workOut(raw); error.textContent = done.ok ? "" : done.reason;
    if (!done.ok) { (done.field === "event" ? $("#events input") : $(`#${done.field}`))?.focus(); return; }
    $("#result").scrollIntoView({ block: "start" }); $("#result h2")?.focus({ preventScroll: true });
  }
  /** Show on the form what the assistant worked out. */
  fillForm() {
    const a = this.answers; for (const id of ["from", "to"]) { const found = this.airports.get(a[id]); if (found && $(`#${id}`).dataset.code !== found.iata) $(`#${id}`).choose(found); }
    const radio = $(`#events input[value="${a.event}"]`); if (radio && !radio.checked) { radio.checked = true; this.extras(a.event); }
    for (const [k, v] of Object.entries(a)) { const value = v === true ? "yes" : v === false ? "no" : String(v); for (const f of $("#claim").querySelectorAll(`[name="${k}"]`)) { if (f.type === "radio") f.checked = f.value === value; else if (!["from", "to"].includes(k)) f.value = value; } }
    this.hideUnflown();
  }

  // ---- the three sheets ----
  show() {
    const r = this.result, box = $("#result"), best = r.laws.find((l) => l.id === this.chosen) || r.laws[0]; box.hidden = false;
    if (!best) { box.replaceChildren(make("section", { className: "sheet bill" }, make("h2", { tabIndex: -1, textContent: "None of the rules we know covers this flight" }), ...r.notApplied.map((n) => make("p", {}, make("b", { textContent: `${n.name}: ` }), n.why)), make("p", { textContent: "The airline’s own conditions of carriage may still promise something. Look for “delays and cancellations” on its website." }))); return; }
    const sum = best.cash ? make("p", { className: "sum" }, best.cash.text, make("small", { textContent: `${best.cash.status === "due" ? "each passenger, in cash" : "each passenger, if the airline cannot prove it was beyond its control"}, under ${best.short}` })) : make("p", { className: "sum", style: "font-size:clamp(1.9rem,4.4vw,3rem)" }, "No cash, but other rights", make("small", { textContent: `under ${best.short}` }));
    const bill = make("section", { className: "sheet bill" }, make("h2", { tabIndex: -1, textContent: `${r.trip.from} to ${r.trip.to}, ${r.trip.km.toLocaleString("en")} km` }), sum, ...r.laws.map((l) => this.lawBlock(l)), r.laws.length > 1 && make("p", { className: "note", textContent: "These do not add up. Pick one; the letter below uses the one you choose." }), r.notApplied.length > 0 && make("details", {}, make("summary", { textContent: "Why not the other rules?" }), ...r.notApplied.map((n) => make("p", {}, make("b", { textContent: `${n.name}: ` }), n.why))));
    const todo = make("section", { className: "sheet todo" }, make("h2", { textContent: "What to do now" }), best.care.length ? make("ul", { className: "care" }, ...best.care.map((i) => make("li", {}, make("b", { textContent: i.title }), `${i.why} If they did not provide it, keep the receipts. `, link(i.source)))) : null, make("ol", {}, ...best.next.map((n) => make("li", {}, n.text, " ", n.url ? make("a", { href: n.url, target: "_blank", rel: "noopener", textContent: new URL(n.url).hostname.replace("www.", "") }) : n.source ? link(n.source) : null)), best.limit ? make("li", {}, best.limit) : null), make("p", { textContent: best.pay }), best.notes.length ? make("ul", { className: "notes" }, ...best.notes.map((n) => make("li", { textContent: n }))) : null);
    box.replaceChildren(bill, todo, this.letterSheet(best));
  }
  lawBlock(l) {
    const pick = this.result.laws.length > 1 && l.id !== this.chosen ? make("button", { type: "button", className: "plain", style: "margin-top:.8rem;font-size:.92rem;padding:.6rem .9rem", textContent: `Use ${l.name} for the letter`, onclick: () => this.useLawForLetter(l.id) }) : null;
    return make("div", { className: "regime" }, make("h3", { textContent: l.short }), make("p", { textContent: l.why }), make("ul", { className: "lines" }, ...l.items.map((i) => make("li", { className: i.status === "not due" ? "not" : i.status }, make("span", { className: "what", textContent: i.title }), make("span", { className: "much", textContent: i.status === "not due" ? "none" : i.amount ? `${i.upTo ? "up to " : ""}${money(i.amount, i.currency)}` : i.status === "depends" ? "depends" : "yes" }), make("p", { className: "why", textContent: i.why }), make("span", { className: "src" }, link(i.source))))), pick);
  }
  letterSheet(best) {
    this.who ??= {}; const area = make("textarea", { id: "letter", spellcheck: true }); area.setAttribute("aria-label", "Your letter"); const write = () => { area.value = letter(this.result, this.chosen, this.who); }; write();
    const fields = make("div", { className: "fields" }, ...FIELDS.map(([k, label, auto]) => { const i = make("input", { id: `who-${k}`, value: this.who[k] || "", autocomplete: auto, oninput: () => { this.who[k] = i.value; write(); } }); return make("div", { className: "field" }, make("label", { htmlFor: i.id, textContent: label }), i); }), make("p", { className: "note", textContent: "These stay in this page. The assistant cannot see them." }));
    const copy = make("button", { type: "button", className: "plain", textContent: "Copy the letter", onclick: async () => { try { await navigator.clipboard.writeText(area.value); copy.textContent = "Copied"; } catch { area.select(); copy.textContent = "Press Ctrl+C"; } setTimeout(() => { copy.textContent = "Copy the letter"; }, 2200); } });
    const mail = make("a", { className: "plain", textContent: "Open in email", href: "#", onclick: () => { mail.href = `mailto:?subject=${encodeURIComponent(`Claim under ${best.short}: ${this.who.flight || "flight"}`)}&body=${encodeURIComponent(area.value)}`; } });
    return make("section", { className: "sheet letter" }, make("h2", { textContent: "The letter" }), make("div", { className: "cols" }, fields, make("div", {}, area, make("div", { className: "act" }, copy, mail, make("button", { type: "button", className: "plain", textContent: "Print", onclick: () => print() })))));
  }
}

/** The answer as other programs get it: no personal details, nothing that belongs to the page. */
export function publicResult({ trip, laws, notApplied, best, disclaimer }) { return { trip, best, laws: laws.map(({ id, name, short, checked, why, cash, items, care, notes, pay, limit, next }) => ({ id, name, short, checked, why, cash, items, care, notes, pay, limit: limit || null, next })), notApplied, disclaimer }; }

if (typeof document !== "undefined" && document.querySelector("#claim")) App.ready = App.start().catch((error) => { console.error(error); $("#form-error").textContent = "The airport list did not load. Check your connection and reload the page."; });
