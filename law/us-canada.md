LAW AS OF 13 DEC 2026. UNITED STATES AND CANADA, FROM OFFICIAL SOURCES.

HOW I READ THE SOURCES
- Justice Laws (laws-lois.justice.gc.ca) sits behind a Cloudflare "Security Check" that returns 403 to every client, including the browser pane. I did not try to get past it. I never read the consolidated APPR there.
- transportation.gov returned 403 to me.
- ecfr.gov HTML redirects to a block page. The eCFR API worked.
- Labels: [READ] means I read the text myself on that URL. [SNIPPET] means I only saw a search-result summary. [NOT CONFIRMED] means I could not verify it on an official page.

====================================================
A. UNITED STATES
====================================================
CURRENCY
- eCFR Title 14 was "up to date as of" 2026-12-10, and its latest amendment was 2026-11-23. Source: https://www.ecfr.gov/api/versioner/v1/titles.json [READ].
- The Part 260, 250 and 259 text below comes from that snapshot, via https://www.ecfr.gov/api/versioner/v1/full/2026-12-10/title-14.xml?part=260 (also ?part=250 and ?part=259) [READ]. These are API URLs. The human URLs are https://www.ecfr.gov/current/title-14/part-260 (and -250, -259), but I could not open those.

1. Statute: 49 U.S.C. 42305, added by the FAA Reauthorization Act of 2024, Pub. L. 118-63 §503(a), 16 May 2024
- URL: https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleVII-partA-subpartii-chap423-sec42305.htm [READ].
- (a) A full refund, including taxes and ancillary fees, for a cancelled or significantly delayed or changed flight if the passenger declines the rebooking, or declines a voucher or credit.
- (b) Refund deadlines: 7 business days if bought by credit card, and 20 days for cash or other payment.
- (c) A voucher or credit is allowed only as an explicit alternative. It must carry a clear notice of the right to a refund and stay valid at least 5 years.
- (d) The statutory minimum for "significantly delayed" is arrival 3 or more hours late on domestic flights and 6 or more hours late on international flights.
- (f) The passenger is deemed to have requested a refund in three cases: no alternative was offered; the passenger rejected the offer; or the passenger did not respond and the flight departed.
- (g) Carriers must tell passengers who are owed a refund.
- (e) Ticket agents: a rule was due within 1 year. I did not check it. 14 CFR 260.3 and 260.6(d)-(e) already refer to ticket agents.

2. 14 CFR Part 260, Refunds (89 FR 32760, 26 Apr 2024; amended 89 FR 65534, 12 Aug 2024) [READ, eCFR API above]
- §260.2 "Significantly delayed or changed flight" has seven triggers:
  1. Departure 3 or more hours earlier (domestic) or 6 or more hours earlier (international).
  2. Arrival 3 or more hours late (domestic) or 6 or more hours late (international).
  3. A different origin or destination airport.
  4. More connection points.
  5. A downgrade in class of service.
  6. For a passenger with a disability, different connecting airports.
  7. For a passenger with a disability, a substitute aircraft that lacks a needed accessibility feature.
- §260.2 "Significantly delayed checked bag":
  - Domestic: not delivered or picked up within 12 hours of the last segment's arrival.
  - International, non-stop segment of 12 hours or less: 15 hours.
  - International, non-stop segment of more than 12 hours: 30 hours.
  - The 15-hour and 30-hour standards apply to the domestic segments of international itineraries.
- §260.2 "Prompt refund":
  - 7 business days for a credit card, citing 14 CFR 374.3.
  - 20 calendar days for cash, check, debit or other payment.
  - Counted from the earliest refund-request date under §260.6(a)(2).
  - "Business days" means Monday to Friday, excluding federal holidays.
- §260.6(a): Full refund of fare, taxes and ancillary fees for any cancelled or significantly changed flight if the consumer rejects the alternatives.
  - It applies to nonrefundable tickets, and only the merchant of record owes it.
  - (a)(2) makes it automatic, with no request needed, in the three cases mirrored from the statute.
- §260.6(b): Special refund rights for passengers with disabilities, and for the people in the same reservation.
- §260.6(c), §260.7, §260.8: A credit or voucher is allowed only as an explicit alternative.
  - It must be valid at least 5 years.
  - The consumer must affirmatively accept it.
  - Restrictions must be disclosed.
- §260.4: Automatic prompt refund of ancillary fees for a service not provided through no fault of the consumer.
  - Examples in the text: flight cancellation, significant change, oversale, aircraft swap, equipment failure.
  - If only some passengers lose the service, the clock starts when the passenger notifies the carrier. That notice counts as a refund request.
- §260.5: Refund of the checked-bag fee for a lost or significantly delayed bag.
  - The passenger must file a Mishandled Baggage Report (MBR). The refund is then automatic.
  - Delay is measured from the opportunity to deplane at the final destination until delivery or pickup.
  - The refund must be at least the fee paid.
  - Exceptions: failure to recheck at the first US entry point; failure to collect a bag that arrived on time; voluntary separation from the bag.
- §260.10: Refund in the original form of payment, and no processing fee.
  - Another form is allowed only if the consumer agrees and it is a "cash equivalent".
- §260.9: Notification duties. §260.11: Contract-of-carriage terms inconsistent with Part 260 are an unfair practice.
- [NOT CONFIRMED] I did not confirm the compliance dates for Part 260. From the Federal Register API [READ], the main rule is 89 FR 32760, effective 25 Jun 2024. The 2024 FAA-Act amendment is 89 FR 65534, effective 12 Aug 2024. Details: https://www.federalregister.gov/documents/2024/04/26/2024-07177/refunds-and-other-consumer-protections
- The eCFR text as of 2026-12-10 shows no text change to Part 260 in 2025 or 2026. The change in force is enforcement discretion only (see item 7).

3. 14 CFR Part 250, Denied boarding (oversales) [READ, eCFR API]
- §250.5(a), domestic (interstate) itineraries:
  - Arrival no more than 1 hour after the original: no compensation.
  - Arrival more than 1 hour but less than 2 hours late: at least 200% of the fare to the destination or first stopover, capped at $1,075.
  - Arrival 2 hours or more late, or no alternate offered: at least 400% of the fare, capped at $2,150.
- §250.5(b), international itineraries departing a US airport:
  - Arrival no more than 1 hour after the original: none.
  - More than 1 hour but less than 4 hours late: 200% of the fare, capped at $1,075.
  - 4 hours or more late, or no alternate: 400% of the fare, capped at $2,150.
- §250.5(d): Zero-fare tickets use the lowest fare in that class on that flight.
- §250.5(e): The dollar caps are reviewed every 2 years using CPI-U (July of the review year), rounded to the nearest $25.
- §250.5(f): The carrier must refund unused ancillary fees to voluntarily or involuntarily bumped passengers. Fees for services used on the alternate transport are excluded.
- §250.6: Exceptions.
  - Non-compliance with ticketing or check-in rules.
  - A smaller aircraft substituted for safety or operational reasons.
  - Weight and balance limits on aircraft with 60 or fewer seats.
  - A seat in a different cabin at no extra charge, with a refund if the lower-fare section is used.
  - Comparable transport arriving within 1 hour.
- §250.2b(d): The carrier must proactively offer compensation.
- §250.8: Payment is due on the day and at the place of the denial. If the alternate transport leaves first, it is due within 24 hours.
- §250.2: The part applies to aircraft with 30 or more seats.
- The caps come from the periodic revision rule, 89 FR 84815 (24 Oct 2024), effective 22 Jan 2025 [READ via the Federal Register API].
  - Enforcement was delayed to 20 Mar 2025 by 90 FR 9952 (20 Feb 2025).
  - Federal Register search: https://www.federalregister.gov/documents/2025/02/20/2025-02814/periodic-revisions-to-denied-boarding-compensation-and-domestic-baggage-liability-limits
- A 2026 revision should have been reviewed under §250.5(e), but a Federal Register search shows none published through 13 Dec 2026. The eCFR still shows $1,075 and $2,150. So $1,075 and $2,150 are current as far as I can confirm.

4. 14 CFR 259.4, Tarmac delay [READ, eCFR API]
- Domestic flights: the opportunity to deplane before the delay exceeds 3 hours.
- International flights: before it exceeds 4 hours.
- Exceptions: the pilot decides safety or security prevents it; or air traffic control says returning would significantly disrupt airport operations. For departing flights there is also a timing exception: the aircraft has begun returning to a gate by the 3-hour (domestic) or 4-hour (international) mark.
- Food and water: by 2 hours.
- Lavatories and medical attention must be available.
- Status updates: when the delay passes 30 minutes.
- Scope (§259.2, §259.3) not read. The tarmac rule covers US airports. Foreign carriers are bound only by the 4-hour international rule.

5. The 24-hour rule, 14 CFR 259.5(b)(4) [READ, eCFR API]
- A reservation must be holdable at the quoted fare without payment, or cancellable without penalty, for at least 24 hours after booking.
- It applies only if the booking is made 7 or more days before departure.
- It applies to a "covered carrier" under §259.3 (I did not read the definition).
- Also in §259.5(b): carriers must disclose that a cheaper fare may be available elsewhere; mishandled baggage is returned within 12 hours (domestic) or 15 or 30 hours (international), citing §260.5.

6. Other rules in force
- Withdrawal of the cash-compensation proposal:
  - DOT withdrew the ANPRM "Airline Passenger Rights" (docket DOT-OST-2024-0062, RIN 2105-AF20) on 17 Nov 2025, 90 FR 51230.
  - It was an advance notice of proposed rulemaking, not a proposed rule. The ANPRM was published 11 Dec 2024, 89 FR 99760.
  - The withdrawal notice cites E.O. 14192 and 14219.
  - URL: https://www.federalregister.gov/documents/2025/11/17/2025-20042/airline-passenger-rights-withdrawal [READ via the API abstract and dates; full text not read].
  - Result: there is no federal cash compensation for delays. The only compensation rules are denied-boarding compensation (Part 250) and statutory bag and fee refunds.
- One-Page Document on Passenger Rights:
  - Final rule, 91 FR 21955, 24 Apr 2026, effective 26 May 2026, amending Part 259.
  - Carriers must submit and post a one-page summary of passenger rights. Compliance is not required until DOT publishes an OMB-approval notice, which I did not find.
  - URL: https://www.federalregister.gov/documents/2026/04/24/2026-08103/one-page-document-on-passenger-rights [READ via the API].
- Ancillary fee disclosure:
  - 91 FR 40368, 2 Jul 2026, effective the same day.
  - It implements the Fifth Circuit's vacatur of the 2024 ancillary-fee rule and restores the 2011 standards in Parts 259 and 399. In the text I read, 14 CFR 399.85 carries this amendment.
  - URL: https://www.federalregister.gov/documents/2026/07/02/2026-13450/increasing-flexibility-on-disclosure-of-airline-ancillary-fees [READ via the API].
  - [NOT CONFIRMED] I did not read the full text of the 2026 final rule.

7. Changes, enforcement discretion and pending items
- "Cancelled flight" and renumbered flights (RIN 2105-AF36, "Refund III"):
  - 90 FR 55999, 5 Dec 2025, paused enforcement until 30 Jun 2026.
  - 91 FR 41556 (document 2026-13675), 7 Jul 2026, extended the pause 1 year, to 7 Jul 2027.
  - The pause covers §§260.6, 260.9 and 399.80(l), but only for a renumbered flight where the passenger is rebooked on the new number and there is no "significant change or delay". The §260.2 definition of "cancelled flight" is unchanged in the eCFR.
  - URLs: https://www.federalregister.gov/documents/2026/07/07/2026-13675/airline-refunds-and-other-consumer-protections and https://www.federalregister.gov/documents/2025/12/05/2025-22140/airline-refunds-and-other-consumer-protections [READ via the API abstracts and dates].
  - A Federal Register search on RIN 2105-AF36 found no proposed rule, only these two notices. The notice says a rulemaking to change the definition is pending.
- Cause-of-delay reporting rule:
  - 91 FR 56588, 3 Sep 2026, implements §511(b) of the 2024 Act, adding a reporting category for ten events excluded from the "Air Carrier" code. It was due to take effect 19 Oct 2026.
  - 91 FR 65456, 15 Oct 2026, delayed that effective date to 1 Feb 2027.
  - It covers data reporting under Part 234. It does not itself create passenger entitlements.
  - URL: https://www.federalregister.gov/documents/2026/10/15/2026-21058/cause-of-airline-delay-and-cancellation-categories-under-section-511b-of-the-faa-reauthorization-act [READ via the API].
- Airworthiness directive maintenance:
  - 90 FR 57138, 10 Dec 2025: OACP will not treat cancellations or delays from unscheduled maintenance forced by an airworthiness directive as "within the airline's control" for the airlines' voluntary customer-service commitments (meals, hotels).
  - It stays in effect until further notice or until the delay-cause rulemaking (RIN 2105-AF29) concludes.
  - [READ via the API.]
- Also published in 2026: proposed rules on fare-advertising flexibility (91 FR 2026-13294 and 2026-15529) and unfair or deceptive practice procedures (2026-13295, 2026-08144).
  - I did not read them. Check them before relying on any rule about price advertising.
- Nothing in 2025 or 2026 changed the 3-hour and 6-hour thresholds, the 7-business-day and 20-day deadlines, or the Part 250 percentages.

====================================================
B. CANADA
====================================================
SOURCE LIMITS AND SPECIAL NOTE
- Justice Laws blocked me, so I did not read the consolidated APPR (https://laws-lois.justice.gc.ca/eng/regulations/SOR-2019-150/) on that site.
- Substitute sources, all official Government of Canada:
  - the Canada Gazette original text, SOR/2019-150 (Part II Vol. 153 No. 11, 29 May 2019) [READ];
  - the amending SOR/2022-134 (Part II Vol. 156 No. 13, 22 Jun 2022, registered 10 Jun 2022) [READ];
  - the CTA guide "Flight Delays and Cancellations: A Guide", which reproduces the consolidated sections 12 to 20 including the 2022 amendments [READ].
- Justice Laws search snippets said "last amended 2022-09-08" and "current to 2026-05-26". [SNIPPET, NOT CONFIRMED on the page.]
- Gazette original: https://gazette.gc.ca/rp-pr/p2/2019/2019-05-29/html/sor-dors150-eng.html
- Gazette 2022 amendment: https://gazette.gc.ca/rp-pr/p2/2022/2022-06-22/html/sor-dors134-eng.html
- CTA guide: https://otc-cta.gc.ca/eng/publication/flight-delays-and-cancellations-a-guide (page last modified 2023-01-13).

1. Status of the December 2024 amendments: PROPOSED ONLY, NOT IN FORCE
- "Regulations Amending the Air Passenger Protection Regulations" was published in Canada Gazette Part I Vol. 158 No. 51 on 21 Dec 2024.
  - URL: https://gazette.gc.ca/rp-pr/p1/2024/2024-12-21/html/reg1-eng.html [READ].
  - Comments were open until 6 Mar 2025.
  - The CTA consultation page says comments were posted 6 Jan 2026. URL: https://otc-cta.gc.ca/eng/consultation/consultation-proposed-amendments-air-passenger-protection-regulations-appr [READ].
- The proposal would replace the three categories with a fixed list of "exceptional circumstances". Carriers would carry the burden of proof.
- Its section 15 says it comes into force on the later of two dates: the day BIA 2023 No. 1 ss. 464(2) and 465(1), (2), (4) are all in force, and the 30th day after Gazette II publication [READ].
- I found no final regulation. The CTA transition book (page last modified 2026-09-25) describes the amendments only as proposed, and says CTA still decides complaints under the three categories (within control, within control but required for safety, outside control) [READ]. URL: https://otc-cta.gc.ca/eng/transition-book-chair-2026/air-passenger-protection
- The CTA page says the proposal was published "in December 2025". The Gazette page itself says 21 Dec 2024. That looks like an error on the CTA page.
- I could not confirm from an official page whether an order in council has brought BIA 2023 ss. 464(2) and 465 into force. [NOT CONFIRMED]
  - The one 2026 BIA 2023 commencement order I read (SI/2026-4) is about employment insurance appeals and is unrelated.
  - I did not check the Gazette Part II index for all of 2025 and 2026. The "no final regulation" conclusion rests on the CTA's own statements.
- Bill C-31, "Budget 2025 Implementation Act, No. 2", Division 17 of Part 4 (the provisions amend the Canada Transportation Act):
  - It would move APPR regulation-making from the CTA to the Minister of Transport and raise fines for systemic violations to $1 million.
  - LEGISinfo [READ at https://www.parl.ca/legisinfo/en/bill/45-1/c-31]: first reading in the House 6 May 2026; House third reading 30 Nov 2026; Senate third reading 9 Dec 2026; status "Awaiting royal assent".
  - The CTA page says "tabled May 2, 2026". LEGISinfo says 6 May 2026.
  - I could not read the bill's Division 17 text or its coming-into-force clause. [NOT CONFIRMED]
  - Royal assent has not been recorded as of the page I read. Check again before launch.

2. Scope [READ]
- The CTA page says the APPR cover "flights to, from, and within Canada, including connecting flights" (Canada Transportation Act s. 86.11(1)).
- Charter flights are covered only if seats are sold for resale (APPR s. 4).
- Large carrier means 2 million or more passengers worldwide in each of the two preceding calendar years. Small carrier is any other (s. 1(2)).
- Denial of boarding is defined in s. 1(3).
- The page I read gives no exclusion for foreign carriers on Canada-bound flights.

3. Delay and cancellation compensation
- These apply under ss. 12(2)(d), 12(3)(d) and 19, only for disruptions within the carrier's control and not required for safety. [READ]
- Notice rule: compensation is owed only if the passenger was told of the delay or cancellation 14 days or less before the original departure (s. 12(2)(d), 12(3)(d)).
- It is based on arrival delay at the ticketed destination. These are the s. 19(1) amounts:

| Arrival delay | Large carrier | Small carrier |
|---|---|---|
| 3 h or more, under 6 h | $400 | $125 |
| 6 h or more, under 9 h | $700 | $250 |
| 9 h or more | $1,000 | $500 |

- s. 19(2): a passenger who takes a refund instead of rebooking still gets $400 (large) or $125 (small) when the disruption is within the carrier's control.
- s. 19(3): the passenger must file a claim with the carrier before the first anniversary of the delay or cancellation.
- s. 19(4): the carrier has 30 days after receiving the claim to pay or explain why not.
- s. 21: compensation must be money, unless the carrier offers a non-expiring alternative of greater value and the passenger confirms in writing, informed of their right to money.
- Under s. 10 (outside the carrier's control) and s. 11 (within control but required for safety), no compensation is owed.
- Under s. 10(1)(a)-(l), the listed examples of outside-control events include war or political instability and weather that makes safe operation impossible. Examples also include air traffic control (ATC) instructions, security threats, airport operation issues and labour disruptions.

4. Standards of treatment (s. 14, delay or cancellation; s. 16, denial of boarding) [READ]
- s. 14(1): applies if the passenger was told of the delay or cancellation less than 12 hours before departure (ss. 11(3)(b), 11(4)(b), 12(2)(b), 12(3)(b)) and in the within-control and safety cases only.
  - The treatment is food and drink in reasonable quantities and a means of communication.
  - It starts once the passenger has waited 2 hours after the original departure time.
- s. 14(2): if an overnight wait is expected, the carrier must offer a hotel and transport to and from it.
- s. 14(3): the carrier may refuse treatment that would further delay the passenger.
- s. 13: the carrier must give the reason, the compensation owed, the standard of treatment and the recourse. It must send status updates every 30 minutes during a delay.
- s. 8: tarmac delay amenities. s. 9: the opportunity to disembark 3 hours after doors close or landing, with a "take-off imminent" exception at 3 hours 45 minutes.

5. Rebooking and refund
- Within the carrier's control, s. 17(1) as amended by SOR/2022-134 [READ]:
  - Large carrier: next available flight on the original carrier or its commercial partners, departing within 9 hours of the original departure time.
  - If it cannot do that, a flight on any carrier departing within 48 hours.
  - If it cannot do that either, transport to a nearby airport plus a flight on any carrier from there.
  - Small carrier: next available flight on the original carrier or its partners.
  - s. 17(2): refund of the unused portion if the alternate arrangements do not meet the passenger's needs. If the passenger is stranded away from the origin and the trip no longer serves a purpose, the carrier must refund the ticket and give a free flight back to the origin.
- Outside the carrier's control, s. 18(1), (1.1)-(1.4) as added by SOR/2022-134 [READ]:
  - The "48 hour rule": the carrier must give a confirmed reservation on its own flight (or a partner's) departing within 48 hours of the original departure time.
  - If it cannot, the passenger chooses a refund or a seat on any carrier (large carriers can use a nearby airport and transport).
  - A passenger eligible for a refund may choose one at any time before a confirmed reservation is provided (s. 18(1.3)).
  - Applies to delays of 3 hours or more, cancellations, and denied boarding (the latter via s. 18(1.4)).
- s. 18.1: refund of additional services if not received on the alternate flight or paid twice. A passenger moved to a lower class must be refunded the difference.
- s. 18.2(1): refunds go to the person who paid, by the original payment method. A non-expiring alternative requires the passenger's written, informed choice.
- s. 18.2(2): the refund deadline is 30 days after the carrier becomes obligated to refund, for all refunds under the APPR.
- The proposed amendments would cut the refund time to 15 days, per the Gazette I summary. They are not in force.

6. Denied boarding (bumping)
- Within the carrier's control, s. 20(1) [READ]:
  - $900 if the passenger arrives under 6 hours late.
  - $1,800 if 6 hours or more but under 9 hours.
  - $2,400 if 9 hours or more.
  - Small carriers pay the same amounts. The 2019 text has no small-carrier tier.
- Timing: payment is due as soon as operationally feasible, and within 48 hours of the denial (s. 20(2)). Payment is based on expected arrival if made early, and adjusted later if the arrival time changes (s. 20(3), (5)).
- Written confirmation is required if payment cannot be made before the replacement flight boards (s. 20(4)).
- The carrier must first ask for volunteers (s. 15(1)). It may not bump a passenger already on board except for safety (s. 15(2)). A written confirmation of any benefit offered to a volunteer is required (s. 15(3)).
- Priority to keep their seats: unaccompanied minors, then passengers with disabilities, then those travelling with family, then those previously denied boarding on the same ticket (s. 15(4)).
- Denied boarding for reasons outside the carrier's control or for safety carries no compensation. Rebooking and refund rules apply (ss. 10(3)(d), 11(5), 17, 18).

7. The 14-day notice rule: see item 3. It does not apply to bumping, which has no notice test.

8. One-year limit and 30-day carrier answer: ss. 19(3) and (4); the CTA overview page says the same [READ]. URL: https://otc-cta.gc.ca/eng/air-travel-complaints-overview (page modified 2025-05-31).

9. CTA complaint process [READ]
- Pages: https://otc-cta.gc.ca/eng/air-travel-complaints-overview and https://otc-cta.gc.ca/eng/air-travel-complaints-resolution-process (the second was modified 2023-09-30).
- First write to the airline and wait 30 days for its answer. Then file with the CTA's Complaints Resolution Office (CRO).
- After a Start Notice, the airline has a maximum of 14 calendar days to answer. The passenger gets a short window to reply.
- Mediation is optional and must start within 30 days of the Start Notice.
- A binding decision must issue within 90 days of the Start Notice.
- The CTA overview says there is no fee to file.
- The CTA's transition book gives the CRO backlog as over 95,000 complaints [READ]. Another snippet mentioned waits over 24 months. [SNIPPET, NOT CONFIRMED.]
- A CRO decision can be challenged by judicial review in Federal Court (per the transition book).

10. Other items I read
- Baggage, s. 23: lost, or more than 21 days late, means fees paid plus the Montreal Convention amount. Delayed 21 days or less means fees paid plus the Convention amount for delay.
- Seat assignment for children under 14, s. 22.
- Maximum penalties for contraventions of designated provisions are $25,000 for corporations under current law. The Gazette I summary says the proposed amendments would raise this to $250,000 (the BIA 2023 change).

====================================================
SUMMARY FOR THE TOOL
====================================================
- US: nothing was repealed or changed in the refund thresholds or deadlines in 2025 or 2026. The enforcement pause covers only renumbered flights, through 7 Jul 2027. The delay-compensation proposal was withdrawn on 17 Nov 2025. Denied-boarding caps are $1,075 and $2,150.
- Canada: the three-category regime is still in force. The Dec 2024 amendments are only proposed. Bill C-31 is awaiting royal assent as of 9 Dec 2026, and its text and commencement are unread.
- Before launch, re-check four things: Bill C-31 royal assent; the Gazette Part II index for any "Regulations Amending the Air Passenger Protection Regulations"; the Justice Laws consolidation date; and any US notice on the Refund III rulemaking.
