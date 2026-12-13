// Canada: the Air Passenger Protection Regulations, SOR/2019-150, as amended by SOR/2022-134. The December 2024 rewrite is only a proposal.
import { control } from "../claim.js";
const APPR = { name: "Air Passenger Protection Regulations", url: "https://otc-cta.gc.ca/eng/publication/flight-delays-and-cancellations-a-guide" };
const at = (article) => ({ law: APPR.name, article, url: APPR.url }), cad = (n) => ({ currency: "CAD", amount: n });
const SUMS = { large: [400, 700, 1000], small: [125, 250, 500], denied: [900, 1800, 2400] };
const step = (late) => (late < 6 ? 0 : late < 9 ? 1 : 2);

export const canada = {
  id: "canada", name: "Canada", short: "Canada’s Air Passenger Protection Regulations", checked: "2026-12-13", sources: [APPR, { name: "SOR/2019-150", url: "https://gazette.gc.ca/rp-pr/p2/2019/2019-05-29/html/sor-dors150-eng.html" }, { name: "SOR/2022-134", url: "https://gazette.gc.ca/rp-pr/p2/2022/2022-06-22/html/sor-dors134-eng.html" }],
  covers(c) { return c.from.country === "CA" || c.to.country === "CA" ? { applies: true, why: "The journey went to, from or within Canada." } : { applies: false, why: "The journey did not touch Canada." }; },
  assess(c) {
    const items = [], care = [], notes = [], late = c.lateHours, small = c.carrier === "ca-small", sums = small ? SUMS.small : SUMS.large;
    // strikes are on the list of causes outside the airline's control; a fault may be "required for safety", which pays nothing
    const blame = c.cause === "own-strike" ? "no" : c.cause === "technical" ? "depends" : control(c);
    const doubt = c.cause === "technical" ? " It is owed unless the repair was needed for safety and was not part of routine maintenance, so ask which." : blame === "depends" ? " It is owed if the cause was within the airline’s control and not needed for safety." : "";
    const cash = (amount, why, article, extra = {}) => items.push({ kind: "cash", title: "Compensation", ...cad(amount), status: blame === "depends" ? "depends" : "due", why: `${why}${doubt}`, source: at(article), ...extra });
    const none = (why, article) => items.push({ kind: "cash", title: "Compensation", ...cad(0), status: "not due", why, source: at(article) });
    const size = () => { if (!["ca", "ca-small"].includes(c.carrier)) notes.push("These are the sums for airlines carrying 2 million passengers a year or more. A smaller airline owes CA$125, CA$250 or CA$500 for a delay or cancellation."); };

    if (c.event === "delay" || c.event === "cancelled") {
      const gone = c.event === "cancelled";
      if (blame === "no") none("The cause was outside the airline’s control.", "section 10");
      else if (gone && c.noticeGiven === "14+") none("They told you more than 14 days ahead.", "section 12(3)(d)");
      else if (c.travelled === false && (gone || (late !== null && late >= 3))) { cash(sums[0], "You took your money back instead of another flight. This comes on top of the refund.", "section 19(2)"); size(); }
      else if (late === null) { if (gone) { cash(sums[2], `It grows with how late you arrived: CA$${sums[0]} from 3 hours, CA$${sums[1]} from 6, CA$${sums[2].toLocaleString("en")} from 9.`, "section 19(1)", { upTo: true, status: "depends" }); size(); } else notes.push("Say how late you arrived. Three hours is where compensation starts."); }
      else if (late < 3) none("You arrived less than 3 hours late.", "section 19(1)");
      else { cash(sums[step(late)], `You arrived ${["between 3 and 6 hours", "between 6 and 9 hours", "9 hours or more"][step(late)]} late.`, "section 19(1)"); size(); }
      if (gone ? true : late !== null && late >= 3 && c.travelled !== true) items.push({ kind: "choice", title: "Another flight, or a refund if it does not suit you", status: "due", why: blame === "no" ? "Outside its control, the airline must find you a seat leaving within 48 hours. If it cannot, you may take a refund." : "The airline must rebook you. If what it offers does not meet your needs, you may take a refund.", source: at(blame === "no" ? "section 18" : "section 17") });
      if (blame !== "no" && (gone ? c.noticeGiven === "under-1" : late !== null && late >= 2)) care.push({ title: "Food, drink and a way to get in touch, and a hotel if you had to stay the night", why: "Due after 2 hours’ wait, if they told you less than 12 hours before departure.", source: at("section 14") });
    }
    if (c.event === "denied") {
      if (c.volunteered) notes.push("You gave up your seat by agreement, so you are owed what you agreed. It must be confirmed in writing (section 15(3)).");
      else if (blame === "no") none("The cause was outside the airline’s control.", "section 10");
      else if (late === null || c.travelled === false) cash(2400, "It grows with how late the other flight would get you there: CA$900 under 6 hours, CA$1,800 from 6, CA$2,400 from 9.", "section 20(1)", { upTo: true, status: "depends" });
      else cash(SUMS.denied[step(late)], `You arrived ${["less than 6 hours", "between 6 and 9 hours", "9 hours or more"][step(late)]} late. It is due within 48 hours of the refusal.`, "section 20");
      items.push({ kind: "choice", title: "Another flight, or a refund if it does not suit you", status: "due", why: "The airline must rebook you first.", source: at(blame === "no" ? "section 18" : "section 17") });
      if (blame !== "no") care.push({ title: "Food, drink and a way to get in touch, and a hotel if you had to stay the night", why: "Due while you wait for the other flight.", source: at("section 16") });
    }
    if (c.event === "downgrade") items.push({ kind: "share", title: "The difference in price back", status: "due", why: "When the airline moved you to another flight in a lower class, it must refund the difference.", source: at("section 18.1") });
    notes.push("Parliament passed a bill in December 2026 that changes who writes these rules, and a rewrite has been proposed since 2024. On 13 December 2026 the rules here were still the ones in force.");
    return { items, care, notes, pay: "Refunds are due within 30 days, to the way you paid. Compensation is money unless you agree in writing to something worth more (sections 18.2 and 21).", limit: ["delay", "cancelled"].includes(c.event) ? "Claim from the airline within one year of the flight (section 19(3))." : null, next: [{ text: "Write to the airline. It has 30 days to pay or say why not.", source: at("section 19(4)") }, { text: "No good answer? Complain to the Canadian Transportation Agency. It is free, but there is a long queue.", url: "https://otc-cta.gc.ca/eng/air-travel-complaints-overview" }] };
  },
};
