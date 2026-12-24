# Usage guide

## Navigation

Use the **Warranty Intelligence** application menu:

| Module | Table | Purpose |
|---|---|---|
| Warranty Claims | `u_wisr_claim` | Dealer claims (newest repair first) |
| Failure Patterns | `u_wisr_failure_pattern` | Systemic issues found by the engine |
| Production Batches (ERP) | `u_wisr_batch` | Serial ranges, plant, supplier, SAP PO / GR references |
| Suppliers | `u_wisr_supplier` | Supplier master with SAP vendor ID |
| Supplier Contracts | `u_wisr_contract` | Quality agreements: recovery %, coverage, covered codes, cap |
| Recovery Requests | `u_wisr_recovery` (WREC) | Proposed recovery per supplier, pending approval |
| Pending My Approval | `sysapproval_approver` | Warranty manager approval queue |
| Supplier Cases | `u_wisr_supplier_case` (WSCS) | The claim sent to the supplier, and money recovered |
| Quality Investigations | `u_wisr_quality_investigation` (WQI) | 8D investigations with containment |
| Manufacturing Facilities | `u_wisr_facility` | The 3 plants |
| KPI Reports | – | Report home. Filter on `WISR -` |

## Lifecycle

```
Claim:     Submitted → Validated (or Incomplete - Info Requested) → Approved → Paid / Rejected
Pattern:   Monitoring → Systemic - Confirmed → In Recovery → Closed
Recovery:  Pending Warranty Manager Approval → Approved → Submitted to Supplier
           → Recovered / Partially Recovered / Disputed   (or Rejected)
Supplier case response: Awaiting → Accepted / Partially Accepted / Disputed
```

## Automation (business rules)

| Rule | Table | When | What it does |
|---|---|---|---|
| WISR - Calculate claim total | Claim | before insert/update | total = parts + labor; assigns `WC-<year>-nnnnn`; defaults state to Submitted |
| WISR - Analyze new dealer claim | Claim | **async** insert, state = Submitted | `WISRUtil.processNewClaim()`: validate → trace → similar claims → pattern → if systemic: quality investigations and recovery requests |
| WISR - Request warranty manager approval | Recovery | after, stage = Pending approval | One approval per member of *WISR Warranty Managers* |
| WISR - Recovery approval decision | Approval | after update | Approved or Rejected flows back to the recovery request; other approvals become *No longer required* |
| WISR - Create supplier case on approval | Recovery | stage changes to Approved | Creates the supplier case; stage → Submitted to Supplier |
| WISR - Track financial recovery | Supplier case | amount or response changes | Rolls the recovered amount up; sets the stage to Recovered / Partial / Disputed |

## Recovery business rules (in `WISRUtil.calculateRecovery`)

A claim in a failure pattern can be recovered from its supplier when **all** of these are true:

1. the claim is **traced to a supplier** that has an **active contract** for the component,
2. its **failure code** is in the contract's *Covered Failure Codes*,
3. *months from batch production date to repair date* is **≤ Coverage (months)**.

Proposed recovery = Σ(eligible claim cost) × *Recovery Rate %*, limited to the contract's *Annual Recovery Cap*.
Each claim records `Supplier Recovery Eligible` and `Recoverable Amount`. The recovery request stores the
**calculation basis** and the reasons claims were ineligible, as evidence for the supplier.

## Running the AI agents

All 7 agents are in **AI Agent Studio** under the name prefix `WISR`. Example prompts:

| Agent | Example prompt |
|---|---|
| WISR Warranty Intake Agent | *Validate warranty claim WC-2026-01251* |
| WISR Failure Pattern Agent | *Are there similar failures to claim WC-2026-01251? Is this systemic?* |
| WISR Component Traceability Agent | *Trace serial VB2408A-003117 to its production batch and supplier* |
| WISR Contract Intelligence Agent | *What are Voltaris' warranty recovery obligations for the HV Battery Coolant Pump?* |
| WISR Recovery Agent | *Preview the supplier recovery for failure pattern WFP-CP-417-…* (then: *create the recovery requests*) |
| WISR Quality Coordination Agent | *Open quality investigations for failure pattern WFP-CP-417-…* |
| WISR Executive Insights Agent | *Give me the executive warranty and supplier recovery summary* |

Every tool calls a method on `global.WISRUtil`, so the same logic can also be run in Scripts - Background:

```javascript
var u = new global.WISRUtil();
gs.info(JSON.stringify(u.findSimilarClaims('WC-2026-01251', 5)));
gs.info(JSON.stringify(u.traceComponent('VB2408A-003117')));
gs.info(JSON.stringify(u.getSupplierContract('SUP-VOL', 'HV Battery Coolant Pump')));
gs.info(JSON.stringify(u.executiveSummary()));
```

## KPI reports

| Report | KPI |
|---|---|
| WISR - Avg Investigation Time (hrs) by Component | Warranty investigation time |
| WISR - Cost per Claim by Component | Cost per claim |
| WISR - Warranty Cost by Component | Exposure overview |
| WISR - CP-417 Failures by Production Batch / by Facility | Traceability |
| WISR - Failure Trend (CP-417) by Month | Repeat failure identification |
| WISR - Exposure by Failure Pattern | Systemic exposure |
| WISR - Proposed Recovery by Supplier | Supplier recovery opportunity |
| WISR - Amount Recovered by Supplier | Supplier recovery rate (realised) |
| WISR - Unresolved Recovery Value by Stage | Value of unresolved recovery opportunities |

The **Executive Insights Agent** (`WISRUtil.executiveSummary()`) returns the computed KPIs:
`cost_per_claim`, `avg_investigation_hours_pattern_claims`, `days_first_claim_to_systemic`,
`recovery_rate_pct_of_exposure`, `realised_rate_pct`, `unresolved_recovery_value` and `unresolved_risks`.

## Submitting a claim through the REST API (simulating a dealer system)

```bash
curl -u "$SN_USER:$SN_PASS" -H "Content-Type: application/json" \
  -X POST "https://<your-instance>.service-now.com/api/now/table/u_wisr_claim" \
  -d '{
    "u_dealer":"Metro EV Motors - Detroit","u_vin":"1FVEV4K72RN318842",
    "u_component":"HV Battery Coolant Pump","u_part_number":"CP-88410-V",
    "u_serial_number":"VB2408A-003117","u_failure_code":"CP-417",
    "u_failure_description":"HV battery over-temperature warning during DC fast charge. DTC P0C73. Impeller seized.",
    "u_repair_description":"Replaced HV battery coolant pump assembly, bled coolant circuit, cleared DTCs.",
    "u_mileage":"21450","u_repair_date":"2026-12-22",
    "u_parts_cost":"3320","u_labor_cost":"1680","u_state":"submitted"}'
```
