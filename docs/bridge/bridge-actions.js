// What this site shares with other agent sites: two reads that return only what anyone can work out on the public page.
// They run here, in a hidden frame on this site's origin, with this site's own rules. Nothing about a visitor is shared.
import { Airports } from "../js/airports.js";
import { assess } from "../js/assess.js";
import { CLAIM_SCHEMA, AIRPORT_SCHEMA, WORDS, brief } from "../js/ask.js";

let list = null;
const airports = () => (list ??= Airports.load());

export function registerActions(actions) {
  const shared = { effect: "read", availability: "bridge", callerOrigins: ["*"] };
  actions.register({ ...shared, name: "find_airports", description: WORDS.find, inputSchema: AIRPORT_SCHEMA, execute: async ({ text }) => ({ airports: (await airports()).search(text).map(({ iata, name, city, country }) => ({ iata, name, city, country })) }) });
  actions.register({ ...shared, name: "check_claim", description: WORDS.check, inputSchema: CLAIM_SCHEMA, execute: async (claim) => brief(assess(claim, await airports())) });
}
