# Owed

**Your flight went wrong. Send them the bill.**

Owed works out what an airline owes a passenger for a late, cancelled, overbooked or downgraded flight. It covers the EU (with Iceland, Norway and Switzerland), the UK, India, the US and Canada. It shows the sum, the rule it comes from with a link to the source, what to do next, and a letter to send.

It is also an open agentic website, built to the [Worldwide Agentic Web profile](https://github.com/cognizant-ai-labs/agentic-web). A clerk runs in the visitor's own browser, on an AI provider and key the visitor chooses. Other agent sites can put a passenger's question to it by address.

## How it fits together

One function, `assess()` in `docs/js/assess.js`, gives every answer. The form, the clerk and other sites' agents all call it, so they cannot disagree, and no sum ever comes from a language model.

| Path | What it is |
| --- | --- |
| `docs/js/laws/` | One file per set of rules. Each has `covers(claim)` and `assess(claim)`, and every result carries its article and a link |
| `docs/js/claim.js` | Reads and checks what somebody says about their flight |
| `docs/js/assess.js` | Asks every law and puts the strongest first |
| `docs/js/letter.js` | Writes the letter from the result |
| `docs/js/page.js` | The form and the three sheets |
| `docs/owed.hocon` | The agent network. `owed.network.json`, the discovery files and two files in `bridge/` are built from it |
| `docs/site-actions.js` | What the clerk may do on the page |
| `docs/bridge/bridge-actions.js` | The two reads shared with every other site |
| `docs/runtime/` | The contest's browser runtime, unchanged |
| `law/` | The research behind the rules, with sources and what could not be confirmed |

## What the clerk may do

| Tool | Effect |
| --- | --- |
| `find_airports`, `check_claim` | Read. Also shared with other agent sites |
| `read_page` | Read. Leaves out the name, email and booking code typed into the letter |
| `fill_in_claim`, `choose_law_for_letter` | Change the page, so the browser first shows the visitor what was understood and asks |

It cannot send anything to an airline.

## Ask it from another agent site

Add the network's address, the folder that holds `agent-manifest.json` followed by `owed`, to an agent's `tools`, and its origin to `allowed_peers`. The assistant can then ask, for example, "London to New York, UK airline, cancelled 3 days before, did not fly. What is owed?"

## Run it

Needs Node 22 or newer and nothing else.

```sh
node tools/serve_site.mjs docs --port 8080
node --test "tests/*.test.mjs" "docs/tests/*.test.mjs"
```

The tests check every band and threshold from both sides, run more than 10,000 combinations of answers through every law, and drive the clerk on the real runtime with a scripted model.

## Limits

- General information, not legal advice. The rules were read on 13 December 2026, and `law/` lists what could not be confirmed.
- A new EU regulation, 2026/2202, applies from 23 October 2027. The site warns about flights after that date and does not yet apply it.
- Lost bags, tarmac delays and missed connections on separate tickets are not covered.
- The clerk's messages, and the answers on the form, go to the AI provider the visitor picks.

## Licences

Apache 2.0, in `LICENSE`. Airports come from [OurAirports](https://ourairports.com/data/), which is in the public domain. Archivo and Courier Prime are under the SIL Open Font License. `docs/runtime/`, `tools/serve_site.mjs` and the mounting code come from Cognizant AI Lab's agentic-web repository, Apache 2.0.
