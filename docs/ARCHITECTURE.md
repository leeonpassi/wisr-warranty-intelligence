# Architecture

## Data model

```
u_wisr_supplier ─┬─< u_wisr_contract
                 ├─< u_wisr_batch >── u_wisr_facility
                 │        │
                 │        └─< u_wisr_claim >── u_wisr_failure_pattern
                 │                                   │
                 ├─< u_wisr_recovery (task) >────────┤
                 │        └─< u_wisr_supplier_case (task)
                 └─< u_wisr_quality_investigation (task) >┘
```

| Table | Key fields |
|---|---|
| `u_wisr_supplier` | name, code, SAP vendor ID, country, recovery contact |
| `u_wisr_facility` | name, plant code, location |
| `u_wisr_batch` | batch number, component, part number, supplier, facility, production date, quantity, ERP (SAP) reference, serial range |
| `u_wisr_contract` | contract number, supplier, component, coverage months, recovery rate %, annual cap, notice days, covered failure codes, obligations |
| `u_wisr_claim` | claim number, dealer, VIN, component, part number, serial, batch, supplier, facility, failure code and description, repair performed, mileage, repair date, parts, labor and total cost, state, complete, validation notes, pattern, recovery eligible, recoverable amount, investigation hours |
| `u_wisr_failure_pattern` | number, component, failure code, claim count, exposure, potential recovery, status, first detected, systemic confirmed, summary |
| `u_wisr_recovery` *(extends task, WREC)* | supplier, contract, pattern, claims included, eligible claims, exposure, proposed recovery, amount recovered, stage, calculation basis, submitted on |
| `u_wisr_supplier_case` *(extends task, WSCS)* | supplier, recovery request, contract, amount claimed, amount recovered, SAP credit memo, supplier response |
| `u_wisr_quality_investigation` *(extends task, WQI)* | pattern, supplier, suspect batch, root cause, containment, 8D stage |

## Logic layer: `global.WISRUtil`

| Method | Used by | Description |
|---|---|---|
| `validateClaim(claim)` | Intake Agent | Mandatory field and VIN checks, total cost, state Validated or Incomplete |
| `findSimilarClaims(claim, limit)` | Failure Pattern Agent | Same component and failure code, grouped by batch, dealer count, systemic flag |
| `detectPattern(component, code)` | Failure Pattern Agent | Upserts the pattern, links claims, exposure, threshold → systemic |
| `traceComponent(claimOrSerial)` | Traceability Agent | Serial prefix → batch → plant and supplier, batch PPM; backfills the claim |
| `getSupplierContract(supplier, component)` | Contract Agent | Active quality agreements and terms |
| `calculateRecovery(pattern)` | Recovery Agent | Applies contract rules per claim; per-supplier totals and ineligibility reasons |
| `createRecoveryRequests(pattern)` | Recovery Agent | Upserts one WREC per supplier with a recoverable amount (stage Pending approval) |
| `initiateQualityInvestigation(pattern)` | Quality Agent | One WQI per supplier with suspect batches and containment (no duplicates) |
| `createSupplierCase(recovery)` | Business rule | WSCS on approval; recovery → Submitted to Supplier |
| `executiveSummary()` | Executive Agent | KPIs, recovery position, unresolved risks |
| `processNewClaim(claim)` | Business rule | Runs the full chain for a newly submitted claim |

## AI agents → tools → methods

| Agent | Tool | Method |
|---|---|---|
| WISR Warranty Intake Agent | WISR Validate Warranty Claim | `validateClaim` |
| WISR Failure Pattern Agent | WISR Find Similar Claims, WISR Detect Failure Pattern | `findSimilarClaims`, `detectPattern` |
| WISR Component Traceability Agent | WISR Trace Component | `traceComponent` |
| WISR Contract Intelligence Agent | WISR Get Supplier Contract | `getSupplierContract` |
| WISR Recovery Agent | WISR Prepare Recovery Package | `calculateRecovery` / `createRecoveryRequests` |
| WISR Quality Coordination Agent | WISR Initiate Quality Investigation | `initiateQualityInvestigation` |
| WISR Executive Insights Agent | WISR Executive Summary | `executiveSummary` |

Agents use the ReAct strategy, the platform default. Tools are script tools (`sn_aia_tool`, type *script*).

## Design choices

* **Deterministic engine and LLM narration.** All amounts come from `WISRUtil`, never from the language model.
  Agents are instructed to use only tool output. That makes the recovery package auditable.
* **Business rules, not Flow Designer.** The end-to-end chain works on any instance, with or without
  Now Assist. Flow Designer flows or an agentic workflow can call the same `WISRUtil` methods.
* **Task-extended operational tables.** Recovery, supplier case and quality investigation inherit
  assignment, approvals, work notes and SLAs.
* **Simulated ERP.** `u_wisr_batch` holds SAP PO and GR references. To integrate with SAP for real, populate it from an
  IntegrationHub SAP spoke or an import set, and push credit memos back from the supplier case.

## Extension ideas

* Replace the serial-prefix trace with a lookup through an SAP spoke (batch / serial master).
* Add an agentic workflow (AI Agent Studio) that orchestrates the 7 agents.
* Add Performance Analytics indicators for the KPIs, with trends over time.
* Add a supplier portal (Service Portal or Supplier Collaboration) so the supplier responds on the case.
