# AIUX app demo runbook

> **Live Otto edition 1.2** — [Install and rehearse the hosted experience](HOSTED.md). Use aiux-hosted for the guided conversation. The earlier aiux-app is retained for compatibility.

> Interactive version with Open buttons for your instance: [`site/aiux.html`](../site/aiux.html).

The Warranty Intelligence AIUX app (`/aiux/wisr-aiux/`) runs the full eight-step story on seven pages.
Every number comes from `global.WISRUtil`, the same engine the business rules and AI agents use.

## Pages

| Page | Path | Use it for |
|---|---|---|
| Command Center | `/aiux/wisr-aiux/home` | KPIs, CP-417 failures by batch, recovery pipeline, open risks |
| Demo Guide | `/aiux/wisr-aiux/demo` | 8 acts that tick off from live data, with Do / Say and "Go to this step" |
| Submit Claim | `/aiux/wisr-aiux/submit` | Pre-filled dealer claim and live agent progress |
| Warranty Claims | `/aiux/wisr-aiux/claims` | All claims; `?pattern=<sys_id>` shows only one pattern's claims |
| Failure Patterns | `/aiux/wisr-aiux/patterns` | Pattern summary, exposure, potential recovery |
| Supplier Recovery | `/aiux/wisr-aiux/recovery` | Calculation basis, Approve / Reject, record the supplier's payment |
| Quality Investigations | `/aiux/wisr-aiux/quality` | 8D investigations per supplier |

In the classic UI, the navigator also has **Warranty Intelligence (AIUX)** → *Open Warranty Intelligence* / *Demo Guide*.

## Before you start

- [ ] Run `scripts/03_reset_demo.js` in Scripts - Background.
- [ ] Log in as a member of **WISR Warranty Managers**, otherwise Approve is disabled.
- [ ] Open **Command Center** and **Demo Guide** in two tabs.

## Runbook (about 15 minutes)

| # | Act | Page | Do | Expect |
|---|---|---|---|---|
| 1 | The problem | Command Center | Show the KPIs and the batch chart | 87 related failures · $435,000 exposure · 1,250 claims |
| 2 | A dealer submits a claim | Submit Claim | Click **Submit claim** (form is pre-filled: serial `VB2408A-003117`, code `CP-417`) | Six agent steps tick off in about 5–10 s · batch VB-2408-A · Voltaris · Northfield · recoverable $4,000 |
| 3 | AI finds the pattern | Failure Patterns | Read the summary, then **View linked claims** | 88 claims · 4 batches · 3 plants · 2 suppliers |
| 4 | Recovery from the contract | Supplier Recovery | Expand **Calculation basis** on Voltaris | Voltaris $284,000 (67/74) · Kestrel $30,000 (14/14) · 7 claims from VB-2303-C excluded |
| 5 | Quality investigation | Quality Investigations | Open an investigation | WQI0001001 Voltaris · WQI0001002 Kestrel · 8D stage D1 |
| 6 | Manager approves | Supplier Recovery | **Approve recovery** on Kestrel, then **Record supplier response** (Accepted · 30000 · CM-9100045512) | Supplier case WSCS0001001 · stage → Recovered |
| 7 | Executive view | Command Center | Click **Refresh** | $440K exposure · $314K proposed (71.4%) · $30K recovered · $284K unresolved |

### Talk track

1. "1,250 claims from 12 dealers, each processed on its own. The batch chart already shows what nobody is looking at: 87 coolant pump failures, $435,000, concentrated in a few batches."
2. "The Intake Agent validates and costs the claim, Traceability resolves the serial to a batch, plant and supplier, the Failure Pattern Agent finds 87 similar claims. It's systemic, so Recovery and Quality start automatically."
3. "88 claims, 12 dealers, 4 batches, 3 plants, 2 suppliers. Not 88 repairs, but one supplier quality problem."
4. "The Recovery Agent applied the contract. Seven claims from VB-2303-C are outside the 36-month window, so they're excluded. Every dollar has a basis the supplier can check."
5. "In parallel, the Quality Coordination Agent opened an 8D per supplier with the suspect batches and containment."
6. "A human approves. Nothing reaches a supplier without the Head of Warranty. When the credit memo arrives, the cash is recorded and the request closes as Recovered."
7. "For the CFO: $314,000 of $440,000 is recoverable, $30,000 is in, $284,000 is one approval away."

**After the demo:** run `scripts/03_reset_demo.js`.

## Install the AIUX app

Prerequisites:
- WISR update set **v1.1.0** committed and demo data seeded (see [INSTALL.md](INSTALL.md)). v1.1.0 makes `WISRUtil` callable from all application scopes and adds the AIUX app API.
- An instance with the AIUX (Lux) runtime, and Node.js 22+ locally. The project asks for Node 24.14+; it was built and tested on Node 22.22.
- Company code **snc**. Otherwise change `scope` in `aiux-app/now.config.json` to `x_<your-code>_wisr` and the `x-snc-wisr-` element prefix to match.

```bash
cd aiux-app
npm install
npx now-sdk auth --add <your-instance>   # one-time
npx now-sdk build                        # expect: 7 pages, 5 widgets
npx now-sdk install                      # keep the rollback link it prints
```

Then open `https://<instance>/aiux/wisr-aiux/home`. You should see 87 related failures and $435,000.

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Failed to load warranty data" | `WISRUtil` isn't callable from `x_snc_wisr`. Commit update set v1.1.0, or set the script include's *Accessible from* to **All application scopes**. |
| Agent steps stay on "waiting" | The async rule *WISR - Analyze new dealer claim* must be active and the scheduler running. Check System Log for `WISR processNewClaim`. |
| Approve is disabled, or "Only WISR Warranty Managers can approve" | Add your user to **WISR Warranty Managers**. The server enforces it. |
| Reset didn't remove the live claim | Set system property `wisr.demo.seeded_on` to a time after the seed and before the demo. |
| Install fails with a scope error | Your company code isn't `snc`. Update the scope and element prefix. |
