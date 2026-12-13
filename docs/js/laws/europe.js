// The EU and the UK: Regulation (EC) 261/2004, and the copy of it the UK kept and amended (last by S.I. 2023/1370).
// They share a skeleton and differ in amounts, in scope, and in where a few rights are written down.
import { control } from "../claim.js";

// EU members and the outermost regions with their own country code, plus Iceland, Norway and Switzerland, which apply the same Regulation
const EU = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE GP MQ GF RE YT MF IS NO CH".split(" "));
const REFORM = "2027-10-23";
const CELEX = (id) => `https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:${id}`;
const CAA = "https://www.caa.co.uk/air-passengers/travel-problems-and-rights/";
const eu = { name: "Regulation (EC) 261/2004", url: CELEX("32004R0261") }, uk = { name: "UK Regulation 261/2004", url: "https://www.legislation.gov.uk/eur/2004/261/contents" };
const read = (name, url, article) => ({ law: name, article, url });

function europe({ id, name, short, law, currency, amounts, sources, scope, inner, delayRight, halfLongHaul, ownStrike, limit, next, extraNotes }) {
  const at = (article) => ({ law: law.name, article, url: law.url });
  return {
    id, name, short, checked: "2026-12-13", sources, covers: scope,
    assess(c) {
      const items = [], care = [], notes = [], late = c.lateHours, inside = inner(c), band = c.km <= 1500 ? 0 : c.km <= 3500 || inside ? 1 : 2;
      const distance = `${c.km.toLocaleString("en")} km${band === 1 && c.km > 3500 ? " inside the EU" : ""}`, blame = c.cause === "own-strike" ? ownStrike.control : control(c);
      const none = (why, article) => items.push({ kind: "cash", title: "Compensation", currency, amount: 0, status: "not due", why, source: at(article) });
      /** Fixed compensation. The airline may halve it when the replacement got in soon after the first flight would have. */
      const fixed = (why, article, { canHalve = false, excuses = true } = {}) => {
        if (excuses && blame === "no") { none("This cause usually counts as extraordinary. The airline must prove that, and that it did all it reasonably could, so ask for the proof.", "Article 5(3)"); return; }
        const soon = [2, 3, 4][band], half = canHalve && c.travelled === true && late !== null && late <= soon;
        const unsure = excuses && blame === "depends";
        items.push({ kind: "cash", title: "Compensation", currency, amount: half ? amounts[band] / 2 : amounts[band], status: unsure ? "depends" : "due", why: `${why} The journey was ${distance}.${half ? ` You arrived within ${soon} hours of the first time, so the airline may pay half.` : ""}${unsure ? ` ${c.cause === "own-strike" ? ownStrike.why : "It is owed unless the airline proves an extraordinary cause."}` : c.cause === "own-strike" && excuses ? ` ${ownStrike.why}` : ""}`, source: at(article) });
      };

      if (c.event === "delay") {
        if (c.travelled === false) none("This is paid for arriving late. You gave up the trip, so the refund is your right instead.", delayRight.article);
        else if (late === null) notes.push("Say how late you arrived. Three hours is where compensation starts.");
        else if (late < 3) none("You arrived less than 3 hours late.", delayRight.article);
        else if (band === 2 && late < 4 && blame !== "no") {
          const unsure = blame === "depends"; items.push({ kind: "cash", title: "Compensation", currency, amount: amounts[2] / 2, status: unsure ? "depends" : "due", why: `Between 3 and 4 hours late on a journey of ${distance}: half the full sum.${unsure ? " It is owed unless the airline proves an extraordinary cause." : ""}`, source: halfLongHaul });
        } else { fixed("You arrived 3 hours late or more.", "Article 7(1)"); if (items.at(-1).status !== "not due") items.at(-1).source = delayRight; }
        // the thresholds below are about departure; arrival is the closest thing we were told
        const meal = [2, 3, 4][band];
        if (late !== null && late >= meal) care.push({ title: "Meals, drinks and two calls or messages", why: `Due once departure is ${meal} hours late on a journey this long.`, source: at("Articles 6(1) and 9") });
        if (late !== null && late >= 5 && c.travelled !== true) items.push({ kind: "choice", title: "Full refund, if you chose not to fly", status: "due", why: "Once departure is 5 hours late you may give up the trip and have your money back within 7 days.", source: at("Articles 6(1)(iii) and 8(1)(a)") });
        if (late !== null && late >= 8) care.push({ title: "A hotel and the ride there and back, if you had to stay the night", why: "Due when the new departure was the next day or later.", source: at("Articles 6(1)(ii) and 9(1)") });
      }

      if (c.event === "cancelled") {
        items.push({ kind: "choice", title: "Full refund or another flight, whichever you choose", status: "due", why: "The choice is yours, whatever the cause. A refund is due within 7 days.", source: at("Articles 5(1)(a) and 8(1)") });
        const early = c.leftEarlierHours ?? 0, [lead, lag] = c.noticeGiven === "7-14" ? [2, 4] : [1, 2];
        if (c.noticeGiven === null) notes.push("Say when they told you. With less than 14 days’ warning there may be compensation.");
        else if (c.noticeGiven === "14+") none("They told you at least 14 days ahead.", "Article 5(1)(c)(i)");
        else if (c.travelled === true && late !== null && early <= lead && late < lag) none(`The flight they moved you to left no more than ${lead} hour${lead > 1 ? "s" : ""} earlier and arrived less than ${lag} hours later.`, "Article 5(1)(c)");
        else { fixed("They told you less than 14 days ahead.", "Articles 5(1)(c) and 7(1)", { canHalve: true }); if (c.travelled === true && late === null) notes.push("Say how much later you arrived on the other flight. A close replacement can halve the sum or end it."); }
        if (c.noticeGiven === "under-1" || c.noticeGiven === null) care.push({ title: "Meals, drinks, calls, and a hotel if you had to stay the night", why: "Due while you wait for the other flight, even when the cause was extraordinary.", source: at("Articles 5(1)(b) and 9") });
      }

      if (c.event === "denied") {
        if (c.volunteered) notes.push("You gave up your seat by agreement, so you are owed what you agreed, plus the choice of refund or another flight (Article 4(1)).");
        else { fixed("They refused you boarding against your will. This is payable at once, and an extraordinary cause is no excuse.", "Articles 4(3) and 7(1)", { canHalve: true, excuses: false }); care.push({ title: "Meals, drinks, calls, and a hotel if you had to stay the night", why: "Due while you wait for the other flight.", source: at("Articles 4(3) and 9") }); notes.push("This does not cover being turned away for good reason, such as health, safety or wrong travel papers (Article 2(j))."); }
        items.push({ kind: "choice", title: "Full refund or another flight, whichever you choose", status: "due", why: "The choice is yours. A refund is due within 7 days.", source: at("Articles 4 and 8(1)") });
      }

      if (c.event === "downgrade") { const share = [30, 50, 75][band]; items.push({ kind: "share", title: `${share}% of the ticket price back`, percent: share, ...(c.fare !== null && c.fareCurrency === currency ? { currency, amount: Math.round(c.fare * share) / 100 } : {}), status: "due", why: `Due within 7 days. The journey was ${distance}.`, source: at("Article 10(2)") }); }

      notes.push(...extraNotes(c));
      return { items, care, notes, limit, pay: "Refunds are due within 7 days. Compensation is money, not vouchers, unless you sign to say otherwise (Article 7(3)).", next };
    },
  };
}

const inEU = (c) => EU.has(c.from.country) && EU.has(c.to.country);
const sturgeon = read("Sturgeon, C-402/07, on Articles 5 to 7 of Regulation 261/2004", CELEX("62007CJ0402"), "ruling 2");

export const eu261 = europe({
  id: "eu", name: "European Union", short: "EU Regulation 261/2004", law: eu, currency: "EUR", amounts: [250, 400, 600], sources: [eu], inner: inEU,
  scope(c) {
    if (EU.has(c.from.country)) return { applies: true, why: "The journey started in the EU, Iceland, Norway or Switzerland, so any airline is covered." };
    if (!EU.has(c.to.country)) return { applies: false, why: "The journey neither started nor ended in the EU, Iceland, Norway or Switzerland." };
    if (c.carrier === "eu") return { applies: true, why: "An EU airline brought you into the EU. Anything you were already given where the journey started may count instead." };
    return { applies: false, why: "For flights into the EU from elsewhere, only airlines based there are covered." };
  },
  delayRight: sturgeon, halfLongHaul: read("Sturgeon, C-402/07, with Article 7(2)(c)", CELEX("62007CJ0402"), "paragraph 63"),
  ownStrike: { control: "yes", why: "The EU’s top court has held that a strike by the airline’s own staff is no excuse (C-195/17 and C-28/20)." },
  limit: "How long you have to sue depends on the country whose courts you use. The Regulation sets no period, so look it up early (C-139/11).",
  next: [{ text: "Write to the airline that flew the plane, not the booking site." }, { text: "No answer in 2 months, or a poor one? Go to the national enforcement body, a dispute body or a small claims court.", url: "https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_en.htm" }],
  extraNotes: (c) => (c.date && c.date >= REFORM ? ["New EU rules, Regulation (EU) 2026/2202, apply from 23 October 2027. This answer uses the older rules and may be wrong for your date."] : []),
});

export const uk261 = europe({
  id: "uk", name: "United Kingdom", short: "UK Regulation 261/2004", law: uk, currency: "GBP", amounts: [220, 350, 520], sources: [uk], inner: () => false,
  scope(c) {
    const home = (a) => a.country === "GB";
    if (home(c.from)) return { applies: true, why: "The journey started in the UK, so any airline is covered." };
    if (home(c.to) && (c.carrier === "uk" || c.carrier === "eu")) return { applies: true, why: "A UK or EU airline brought you into the UK. Anything you were already given where the journey started may count instead." };
    if (EU.has(c.to.country) && c.carrier === "uk") return { applies: true, why: "A UK airline flew you into the EU." };
    return { applies: false, why: home(c.to) ? "For flights into the UK from elsewhere, only UK and EU airlines are covered." : "The journey did not start in the UK, and no UK airline flew you into the UK or the EU." };
  },
  delayRight: read(uk.name, uk.url, "Articles 6(3) and 7(1)"), halfLongHaul: read("UK Civil Aviation Authority, Delays", `${CAA}flight-delays-and-cancellations/delays/`, "flights over 3,500 km"),
  ownStrike: { control: "depends", why: "The UK regulator does not list strikes by the airline’s own staff among its likely excuses, but we found no official page that settles it." },
  limit: "You have 6 years to go to court in England and Wales, and 5 in Scotland.",
  next: [{ text: "Write to the airline that flew the plane, in your own name." }, { text: "No answer in 8 weeks, or a poor one? Use the dispute body the airline belongs to.", url: `${CAA}travel-complaints/alternative-dispute-resolution/` }, { text: "If it belongs to none, ask the regulator’s passenger team.", url: `${CAA}travel-complaints/how-the-caa-can-help/` }],
  extraNotes: () => [],
});
