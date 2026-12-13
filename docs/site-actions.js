// Registers what this page can do with the agent runtime. Anything that changes the page is marked "irreversible", which
// makes the browser show the visitor the change and ask before it runs. Each action calls the function the form itself uses.
import { App } from "./js/page.js";
import { assess } from "./js/assess.js";
import { LAWS } from "./js/laws/index.js";
import { CLAIM_SCHEMA, AIRPORT_SCHEMA, WORDS, brief } from "./js/ask.js";

const none = { type: "object", properties: {}, additionalProperties: false };

export async function registerActions(actions) {
  // the airport list loads with the page; nothing here works without it
  await App.ready;
  actions.register({ name: "find_airports", description: WORDS.find, effect: "read", inputSchema: AIRPORT_SCHEMA, execute: ({ text }) => ({ airports: App.page.findAirports(text) }) });
  actions.register({ name: "check_claim", description: WORDS.check, effect: "read", inputSchema: CLAIM_SCHEMA, execute: (claim) => brief(assess(claim, App.page.airports)) });
  actions.register({
    name: "read_page", effect: "read", inputSchema: none,
    description: "Read what is on the page now: the form's answers, the result and which law the letter uses. The visitor can change them without you, so call it again in each turn that needs it. It leaves out the name, email and booking code typed into the letter.",
    execute: () => { const s = App.page.getState(); return { ...s, result: s.result ? brief({ ok: true, ...s.result }) : null }; },
  });
  actions.register({
    name: "fill_in_claim", effect: "irreversible", inputSchema: CLAIM_SCHEMA,
    description: "Fill in the form for the visitor and show the bill, the next steps and the letter on the page. Call it when the visitor tells you what happened to their own flight and you know both airports, what went wrong and whose airline it was. Replaces the answers on the form. The browser first shows the visitor what you understood and asks them to agree, so do not ask yourself. Returns the result, or ok false with a reason. Sends nothing to the airline.",
    execute: (claim) => brief(App.page.workOut(claim)),
  });
  actions.register({
    name: "choose_law_for_letter", effect: "irreversible",
    description: "Rewrite the letter on the page under another law that covers the flight. Call it only when the visitor asks. The law must be one in the page's result. The browser asks them to agree first.",
    inputSchema: { type: "object", additionalProperties: false, required: ["law"], properties: { law: { type: "string", enum: LAWS.map((l) => l.id), description: "The law's id from the result." } } },
    execute: ({ law }) => App.page.useLawForLetter(law),
  });
}
