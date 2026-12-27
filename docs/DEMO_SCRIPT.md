# Demo script: Warranty Intelligence and Supplier Recovery

> **Live Otto edition 1.2** — [Install and rehearse the hosted experience](HOSTED.md). Use aiux-hosted for the guided conversation. The earlier aiux-app is retained for compatibility.

> An interactive version with navigation links is in [`site/demo.html`](../site/demo.html).
> To run the demo inside the AIUX app instead, see [AIUX_DEMO.md](AIUX_DEMO.md).

**Length:** 15–20 minutes · **Audience:** Head of Warranty, Chief Quality Officer, CFO
**Pre-req:** package installed, demo data seeded, `04_verify_install.js` all PASS.

---

## Before the demo (5 minutes)

- [ ] Run `scripts/03_reset_demo.js` so there are no patterns, recovery requests or supplier cases yet.
- [ ] Log in as the user who ran the seed script (they're in *WISR Warranty Managers*).
- [ ] Open browser tabs:
  1. **Warranty Claims** list
  2. **AI Agent Studio** (agents filtered to `WISR`)
  3. **Pending My Approval**
  4. **Reports** filtered on `WISR -`
- [ ] Have the claim values from Act 1 ready to paste.

---

## Act 0: The problem (2 min)

**Show:** the Warranty Claims list (1,250 claims).

> "This is what a warranty organisation sees every day: 1,250 claims from 12 dealerships.
> Each dealer repairs the car, files the claim and gets paid. Nobody is looking *across* claims.
> Hidden in here are 87 failures of the same EV component, the HV battery coolant pump.
> That's **$435,000** of warranty cost that nobody has connected to a supplier."

Optional: group the list by **Component**. The coolant pump looks no worse than any other component until you
group by **Failure Code**.

---

## Act 1: A dealer submits a claim (3 min)

**Do:** Warranty Claims → **New**:

| Field | Value |
|---|---|
| Dealer | Metro EV Motors - Detroit |
| VIN | 1FVEV4K72RN318842 |
| Component | HV Battery Coolant Pump |
| Part Number | CP-88410-V |
| Component Serial Number | **VB2408A-003117** |
| Failure Code | **CP-417** |
| Failure Description | HV battery over-temperature warning during DC fast charge; DTC P0C73; impeller seized. |
| Repair Performed | Replaced coolant pump assembly, bled circuit, cleared DTCs. |
| Mileage (km) | 21450 |
| Repair Date | (yesterday) |
| Parts Cost / Labor Cost | 3320 / 1680 |
| State | Submitted |

**Submit**, wait about 5 seconds, then reopen the claim.

> "The moment the claim lands, the **Warranty Intake Agent** checks it is complete: all mandatory fields, a valid VIN, and the cost totalled
> ($5,000). The **Component Traceability Agent** has already resolved the serial number to
> **batch VB-2408-A**, built at **Northfield EV Assembly** with a pump from **Voltaris Components**.
> And the claim is now linked to a **failure pattern**."

**Point at:** State = *Validated*, Production Batch, Supplier, Facility, Failure Pattern, *Supplier Recovery Eligible* = true, Recoverable Amount = $4,000.

> **Fallback:** if you're offline or AI Agent Studio isn't licensed, everything above is produced by the business
> rule and `WISRUtil`, so the demo works the same way.

---

## Act 2: AI identifies the pattern (3 min)

**Open** the Failure Pattern from the claim.

> "The **Failure Pattern Agent** compared this claim with every historical claim. It found **87 claims** for the
> same component and failure code, at 12 dealers, from 4 production batches, 3 plants and 2 suppliers.
> That's over the systemic threshold, so it's no longer 87 separate repairs. It's one
> **systemic supplier quality issue**."

**Show the agent (optional):** AI Agent Studio → *WISR Failure Pattern Agent* → Test →
*"Are there similar failures to claim WC-2026-01251? Is this systemic?"*

**Show:** report **WISR - CP-417 Failures by Production Batch**:
VB-2408-A (41), VB-2409-B (26), KT-2410-07 (14), VB-2303-C (7).

---

## Act 3: Trace through ERP and retrieve the contract (3 min)

**Open** Production Batches → **VB-2408-A**.

> "This is the ERP link: the SAP purchase order and goods receipt, serial range, production date and quantity.
> 41 field failures out of 4,800 units is about 8,500 PPM. That's a bad batch."

**Agent prompt:** *WISR Contract Intelligence Agent* → *"What are Voltaris' warranty recovery obligations for the HV Battery Coolant Pump?"*

> "The **Contract Intelligence Agent** retrieves quality agreement **VOL-SQA-2023-014**: 80% of the
> warranty cost, for parts within 36 months of production, failure codes CP-417 and CP-418, with 90 days to notify.
> The supplier must provide containment within 48 hours and an 8D within 10 business days."

---

## Act 4: Recovery calculated using business rules (3 min)

**Open** Recovery Requests. There are two, both *Pending Warranty Manager Approval*.

| Request | Supplier | Claims | Eligible | Proposed |
|---|---|---|---|---|
| WREC0001001 | Voltaris Components GmbH | 74 | 67 | $284,000 |
| WREC0001002 | Kestrel Thermal Systems Inc. | 14 | 14 | $30,000 |

Before the live claim, the history alone gives **$310,000 of $435,000**. The live $5,000 claim adds $4,000.

> "The **Recovery Agent** didn't just multiply by 80%. It applied the contract. **Seven claims from batch
> VB-2303-C are excluded.** Those pumps were built in March 2023, so they're outside the 36-month coverage window.
> That's what makes the package defensible: every amount has a calculation basis the supplier can check."

**Point at:** the *Calculation Basis* field.

---

## Act 5: Quality investigation initiated (2 min)

**Open** Quality Investigations: WQI0001001 (Voltaris) and WQI0001002 (Kestrel).

> "In parallel, the **Quality Coordination Agent** opened an 8D investigation for each supplier, assigned to
> Quality Engineering, with the suspect batches and proposed containment: quarantine stock, a dealer
> technical service bulletin, and supplier sorting at the supplier's cost. Quality and finance are working from the same evidence."

---

## Act 6: The warranty manager approves (2 min)

**Open** Pending My Approval → the **Kestrel** request ($30,000) → **Approve** (comment: *Contract terms verified*).

**Open** Supplier Cases → **WSCS0001001**, Awaiting Response, $30,000 claimed.

> "There's a human in the loop. The Head of Warranty approves, and a **supplier case** is opened automatically. That's the formal
> recovery claim to Kestrel, with the contract and the calculation attached."

**Do:** on the supplier case set *Supplier Response* = **Accepted**, *Amount Recovered* = **30000**,
*SAP Credit Memo* = `CM-9100045512`, then **Save**.

> "When the supplier issues the credit memo in SAP, the money is recorded here, and the recovery request
> moves to **Recovered**. Finance can see exactly what has been recovered."

---

## Act 7: Executive insights (2 min)

**Agent prompt:** *WISR Executive Insights Agent* → *"Give me the executive warranty and supplier recovery summary."*

Expected key figures, after approving and recovering Kestrel:

* Exposure in recovery: **$440,000**
* Proposed recovery: **$314,000** (71.4% of exposure)
* Recovered to date: **$30,000**
* Unresolved recovery value: **$284,000** (Voltaris, awaiting approval)
* Unresolved risks: 2 open 8D investigations; 7 claims ($35,000) not recoverable

> "For the CFO: $314,000 of the $440,000 exposure is recoverable, $30,000 is already in the bank, and $284,000
> is waiting on one approval. The open risk is two unresolved quality investigations and $35,000 of
> cost that's out of contract coverage."

---

## Close: why partners invest (1 min)

> "This connects ServiceNow with manufacturing engineering, SAP, supplier operations and financial recovery.
> The value is measured in cash recovered, not tickets closed: a CFO-level business case."

---

## After the demo

Run `scripts/03_reset_demo.js`. It deletes the live claim, patterns, recovery requests, supplier cases,
investigations and approvals, and keeps the 1,250 historical claims.

## Talk track numbers (cheat sheet)

| | Before live claim | After live claim |
|---|---|---|
| CP-417 claims | 87 | 88 |
| Exposure | $435,000 | $440,000 |
| Proposed recovery | $310,000 | $314,000 |
| Voltaris | 66/73 eligible → $280,000 | 67/74 → $284,000 |
| Kestrel | 14/14 → $30,000 | 14/14 → $30,000 |
| Ineligible | 7 claims (VB-2303-C), $35,000 | same |
