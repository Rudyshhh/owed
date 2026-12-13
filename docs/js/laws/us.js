// The United States: refunds (49 U.S.C. 42305 and 14 CFR Part 260) and bumping (14 CFR Part 250). No federal rule pays cash for a delay.
const US = new Set(["US", "PR", "VI", "GU", "AS", "MP"]);
const REFUND = { name: "14 CFR Part 260", url: "https://www.ecfr.gov/current/title-14/part-260" }, BUMP = { name: "14 CFR Part 250", url: "https://www.ecfr.gov/current/title-14/part-250" };
const at = (law, article) => ({ law: law.name, article, url: law.url }), usd = (n) => ({ currency: "USD", amount: n });

export const us = {
  id: "us", name: "United States", short: "US Department of Transportation rules", checked: "2026-12-13", sources: [REFUND, BUMP],
  covers(c) {
    const from = US.has(c.from.country), to = US.has(c.to.country);
    if (!from && !to) return { applies: false, why: "The journey did not touch the United States." };
    if (c.event === "denied" && !from) return { applies: false, why: "The US rules on bumping only cover flights leaving a US airport." };
    return { applies: true, why: from && to ? "The journey was inside the United States." : "The journey went to or from the United States." };
  },
  assess(c) {
    const items = [], notes = [], domestic = US.has(c.from.country) && US.has(c.to.country), late = c.lateHours, limit = domestic ? 3 : 6, where = domestic ? "a domestic journey" : "an international journey";
    const refund = (why, article, status = "due") => items.push({ kind: "refund", title: "Full refund, if you did not fly", status, why, source: at(REFUND, article) });
    const none = (why, source) => items.push({ kind: "cash", title: "Compensation", ...usd(0), status: "not due", why, source });

    if (c.event === "delay") {
      none("No US federal rule pays cash for a delay. A proposal to add one was withdrawn in November 2025.", { law: "Federal Register", article: "90 FR 51230", url: "https://www.federalregister.gov/documents/2025/11/17/2025-20042/airline-passenger-rights-withdrawal" });
      if (late === null) notes.push(`Say how late you arrived. On ${where}, ${limit} hours is where the right to a refund starts.`);
      else if (c.travelled === true) refund("You flew, so the fare is not refunded. The right is to turn the trip down.", "§ 260.6(a)", "not due");
      else if (late >= limit) refund(`${limit} hours late or more on ${where} counts as a significant delay. If you turned the trip down you get everything back, even on a non-refundable ticket.`, "§§ 260.2 and 260.6(a)");
      else refund(`On ${where}, the delay has to reach ${limit} hours.`, "§ 260.2", "not due");
      notes.push("Meals and hotels are each airline’s own promise here, not a federal rule. Read its customer service plan and ask.");
    }
    if (c.event === "cancelled") {
      none("No US federal rule pays cash for a cancellation.", at(REFUND, "the whole part: refunds only"));
      if (c.travelled === true) refund("You took the other flight, so the fare is not refunded.", "§ 260.6(a)", "not due");
      else refund("The flight was cancelled. If you turned down the other flight or a voucher, the fare, taxes and extras come back, even on a non-refundable ticket.", "§ 260.6(a)");
      notes.push("You may refuse a voucher and ask for the money. Meals and hotels are each airline’s own promise here, not a federal rule.");
    }
    if (c.event === "denied") {
      if (c.volunteered) notes.push("You gave up your seat by agreement, so you are owed what you agreed, not the fixed amounts.");
      else {
        const edge = domestic ? 2 : 4, noFlight = c.travelled === false;
        if (!noFlight && late !== null && late <= 1) none("You arrived within an hour of the first time.", at(BUMP, "§ 250.5"));
        else {
          const unknown = late === null && !noFlight, high = noFlight || unknown || late >= edge, cap = high ? 2150 : 1075, times = high ? 4 : 2, exact = c.fare !== null && c.fareCurrency === "USD" && !unknown;
          items.push({ kind: "cash", title: "Compensation", ...usd(exact ? Math.min(cap, Math.round(c.fare * times)) : cap), upTo: !exact, status: unknown ? "depends" : "due", why: `${unknown ? `It turns on how late you arrived: twice the one-way fare up to $1,075, or four times up to $2,150 from ${edge} hours.` : `${noFlight ? "With no other flight" : `Arriving ${late >= edge ? `${edge} hours late or more` : `between 1 and ${edge} hours late`}`}, you get ${times === 4 ? "four times" : "twice"} the one-way fare, up to $${cap.toLocaleString("en")}.`}${exact || unknown ? "" : " Enter the fare in dollars for an exact sum."}`, source: at(BUMP, domestic ? "§ 250.5(a)" : "§ 250.5(b)") });
          notes.push("This covers overbooked flights. It is not owed if you missed check-in, if a smaller plane was needed for safety or operations, or on planes with fewer than 30 seats (§§ 250.2 and 250.6).");
        }
      }
      if (c.travelled === false) refund("You did not travel.", "§ 260.6(a)");
    }
    if (c.event === "downgrade") { refund("A move to a lower class counts as a significant change. You may turn the flight down and have everything back.", "§§ 260.2 and 260.6(a)"); notes.push("If you flew anyway, ask for the difference in fare."); }
    return { items, care: [], notes, pay: "Refunds: 7 working days to a credit card, 20 days for any other way of paying, in the form you paid (§§ 260.2 and 260.10). Bumping is paid on the day.", limit: null, next: [{ text: "Ask whoever took your payment, in writing, for a refund and not a voucher." }, { text: "No good answer? Complain to the Department of Transportation.", url: "https://www.transportation.gov/airconsumer" }] };
  },
};
