// India: DGCA Civil Aviation Requirements, Section 3, Series M, Part IV (Rev 4, in force 15 February 2023) and Part II (Rev 3, in force 26 March 2026).
import { control } from "../claim.js";
const CAR = { name: "DGCA CAR Section 3, Series M, Part IV", url: "https://www.dgca.gov.in/digigov-portal/Upload?flag=iframeAttachView&attachId=we1PSlOuQhYdHcwKKrm7ew%3D%3D" }, REFUND = { name: "DGCA CAR Section 3, Series M, Part II", url: "https://www.dgca.gov.in/digigov-portal/" };
const at = (law, para) => ({ law: law.name, article: para, url: law.url }), rupees = (n) => ({ currency: "INR", amount: n });

export const india = {
  id: "india", name: "India", short: "India’s DGCA rules", checked: "2026-12-13", sources: [CAR, REFUND],
  /** Which flights: Indian airlines, and any airline flying to or from India (para 1.2). */
  covers(c) {
    const touches = c.from.country === "IN" || c.to.country === "IN";
    if (c.carrier === "in") return { applies: true, why: "An Indian airline operated the flight." };
    if (touches && c.from.country === "IN" && c.to.country === "IN") return { applies: true, why: "The flight was inside India." };
    if (touches) return { applies: true, why: "The flight went to or from India. A foreign airline may follow its home country’s rules on compensation instead (para 3.6.1)." };
    return { applies: false, why: "The flight did not touch India and no Indian airline operated it." };
  },
  assess(c) {
    const items = [], care = [], notes = [], domestic = c.from.country === "IN" && c.to.country === "IN", foreign = c.carrier !== "in", blame = control(c), late = c.lateHours;
    const capped = (cap, para, why, times = 1) => {
      const own = c.fare !== null && c.fareCurrency === "INR" ? Math.min(cap, c.fare * times) : null;
      items.push({ kind: "cash", title: "Compensation", ...rupees(Math.round(own ?? cap)), upTo: own === null, status: foreign ? "depends" : "due", why: `${why}${own === null ? " You get this or your fare, whichever is less, so enter the basic fare and fuel charge for an exact sum." : ""}${foreign ? " A foreign airline may use its home rules instead." : ""}`, source: at(CAR, para) });
    };
    if (c.event === "denied") {
      if (c.volunteered) notes.push("You gave up your seat by agreement, so you are owed what you agreed, not the fixed amounts (para 3.2.1).");
      else if (c.replacementWaitHours !== null && c.replacementWaitHours <= 1) items.push({ kind: "cash", title: "Compensation", ...rupees(0), status: "not due", why: "Your new flight left within an hour of the old one.", source: at(CAR, "3.2.2") });
      else if (c.travelled === false) { capped(20000, "3.2.2(c)", "You turned down the other flight: four times the one-way basic fare and fuel charge, up to ₹20,000, on top of a full refund.", 4); items.push({ kind: "refund", title: "Full refund of the ticket", status: "due", why: "You did not take the other flight.", source: at(CAR, "3.2.2(c)") }); }
      else if (c.replacementWaitHours !== null && c.replacementWaitHours > 24) capped(20000, "3.2.2(b)", "Your new flight left more than 24 hours later: four times the one-way basic fare and fuel charge, up to ₹20,000.", 4);
      else { capped(10000, "3.2.2(a)", `Your new flight left ${c.replacementWaitHours === null ? "(we assume) " : ""}within 24 hours: twice the one-way basic fare and fuel charge, up to ₹10,000.`, 2); }
    }
    if (c.event === "cancelled") {
      items.push({ kind: "choice", title: "Another flight or a full refund, whichever you accept", status: "due", why: "The airline must offer both.", source: at(CAR, "3.3.1") });
      const cap = c.flightHours <= 1 ? 5000 : c.flightHours <= 2 ? 7500 : 10000;
      if (blame === "no") items.push({ kind: "cash", title: "Compensation", ...rupees(0), status: "not due", why: "The cause was outside the airline’s control.", source: at(CAR, "1.4, 1.5 and 3.3.4") });
      else if (!c.gaveContact) items.push({ kind: "cash", title: "Compensation", ...rupees(0), status: "not due", why: "No phone number or email was given when the ticket was booked.", source: at(CAR, "3.3.3") });
      else if (c.noticeGiven === null) notes.push("Say when they told you. Less than 24 hours’ warning is what brings compensation.");
      else if (c.noticeGiven !== "under-1") items.push({ kind: "cash", title: "Compensation", ...rupees(0), status: "not due", why: "They told you at least 24 hours ahead.", source: at(CAR, "3.3.1 and 3.3.2") });
      else if (c.travelled === true) items.push({ kind: "cash", title: "Compensation", ...rupees(0), status: "not due", why: "The rule gives another flight, or else compensation with the refund. You took the other flight.", source: at(CAR, "3.3.2") });
      else { capped(cap, "3.3.2", `Less than 24 hours’ warning on a flight of ${c.flightHoursGuessed ? "about " : ""}${c.flightHours} hours. This comes with the refund, if you do not fly.`); if (c.cause === "own-strike" || c.cause === "unknown") items.at(-1).status = "depends", items.at(-1).why += c.cause === "unknown" ? " Ask for the reason in writing: some causes end this right." : " The rules list strikes among causes outside the airline’s control."; }
    }
    if (c.event === "delay") {
      items.push({ kind: "cash", title: "Compensation", ...rupees(0), status: "not due", why: "India’s rules give no cash for a delay, however long. They give meals, a way out and a hotel.", source: at(CAR, "3.4") });
      if (late !== null) {
        const meal = c.flightHours <= 2.5 ? 2 : c.flightHours <= 5 ? 3 : 4; if (late >= meal) care.push({ title: "Meals and refreshments", why: `Due from ${meal} hours’ delay on a flight this long, if you had checked in on time.`, source: at(CAR, "3.4.1 and 3.8.1") });
        if (domestic && late > 6 && c.travelled !== true) items.push({ kind: "choice", title: "Another flight within 6 hours, or a full refund", status: "due", why: "A domestic flight delayed by more than 6 hours.", source: at(CAR, "3.4.2") });
        if (late > 24 || (late > 6 && c.nightDeparture)) care.push({ title: "A hotel, and the ride there and back", why: late > 24 ? "The delay passed 24 hours." : "The delay passed 6 hours on a flight due out between 8 pm and 3 am.", source: at(CAR, "3.4.3 and 3.8.1") });
      }
      if (blame === "no" && care.length) notes.push("When the cause is outside the airline’s control, it need not provide meals or a hotel (para 3.4.4). Ask anyway: many do.");
    }
    if (c.event === "downgrade") { const share = domestic ? 75 : c.km <= 1500 ? 30 : c.km <= 3500 ? 50 : 75; items.push({ kind: "share", title: `${share}% of the ticket price back`, percent: share, ...(c.fare !== null && c.fareCurrency === "INR" ? rupees(Math.round(c.fare * share / 100)) : {}), status: "due", why: domestic ? "A domestic flight: three quarters of the ticket, taxes included." : `An international flight of ${c.km.toLocaleString("en")} km.`, source: at(CAR, "3.5.1") }); }
    if (blame === "no" && c.event === "cancelled") notes.push("The rules do not spell out the refund when the cause is outside the airline’s control. We read them as ending only the compensation.");
    return { items, care, notes, pay: "Refunds: 7 days to a credit card, at once for cash, and 14 working days through an agent or booking site, which the airline must see to (Part II, para 3).", next: [{ text: "Write to the airline and ask for its nodal officer. It must give your complaint a number.", source: at(CAR, "3.9.1 and 3.10") }, { text: "No good answer? File it on AirSewa.", url: "https://www.airsewa.gov.in" }, { text: "After that, a consumer commission or a court.", source: at(CAR, "3.9.3") }] };
  },
};
