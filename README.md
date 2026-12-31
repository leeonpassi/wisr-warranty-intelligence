# WISR: Warranty Intelligence and Supplier Recovery

## Start here

**In one sentence:** a demo that shows how a vehicle maker could notice that many dealers are repairing the same faulty part, work out which supplier is responsible, and claim the money back.

**The story, in five steps**

1. Dealers file warranty claims one at a time, so nobody sees the pattern.
2. The system counts similar failures and raises an alert when there are too many.
3. It traces the parts to a production batch and a supplier.
4. It applies the supplier contract to work out how much can be recovered.
5. A manager approves, and the recovered money is tracked.

All companies, vehicles, claims and amounts are made up. There is no connection to a real SAP or finance system.

**Which version am I looking at?**

| Version | What it is | Read |
|---|---|---|
| 1.2 | The hosted demo you present. The sections below mostly describe it. | [Hosted guide](docs/HOSTED.md) |
| 1.3 | A newer candidate with stricter approvals. Not rolled out to an instance as the main demo. | [Implementation notes](docs/IMPLEMENTATION.md) |
| W13 | A renamed, separate copy of 1.3 so it can be installed without touching the original. | [Release contents](docs/W13-RELEASE.md) |

**To install the demo:** follow [Quick start](#quick-start) for the core package, then the [hosted guide](docs/HOSTED.md) for the 1.2 screens.

**What is in each folder**

| Folder | Contents |
|---|---|
| `src/` | The business logic in readable form. Begin with `src/script-includes/WISRUtil.js`. |
| `aiux-hosted/` | The current web screens. |
| `aiux-app/` | The earlier web screens, kept for compatibility. |
| `isolated/` | The W13 copy. Its import file is `isolated/package/W13.xml`. |
| `update-set/` | The files you import into ServiceNow. |
| `scripts/` | Seeding, checking, packaging and cleanup scripts. Some run inside ServiceNow and change data, so read one before running it. |
| `tests/` | Checks that run on your own computer. |
| `docs/`, `site/` | Guides as Markdown and as web pages. |

**Try it without a ServiceNow instance** (needs Node.js):

```sh
node --test tests/*.test.cjs
```

**Words used here**

| Term | Meaning |
|---|---|
| Update set | A file that carries ServiceNow configuration from one instance to another. |
| AIUX | ServiceNow's toolkit for building custom web screens. |
| Now Assist | ServiceNow's generative AI features. |
| Otto | The ServiceNow chat assistant. |
| Instance | One ServiceNow environment. |

**WISR 1.3** · [Isolated release, synthetic data and offline replay](docs/W13-RELEASE.md)

**1.3 implementation candidate** · [Phase-by-phase changes, gates and rehearsal](docs/IMPLEMENTATION.md) · [Scale replay](docs/SCALE.md) · [Now Assist evaluation](docs/NOW-ASSIST.md)

Run `scripts/verify-candidate.sh` locally. The existing installation instructions below describe the 1.2 demonstration. The candidate requires separate analyst and manager identities and an isolated installation.

[Phase 0 baseline, regression tests and release gates](docs/PHASE-0.md)

> **Live Otto edition 1.2** — [Install and rehearse the hosted experience](docs/HOSTED.md). Use aiux-hosted for the guided conversation. The earlier aiux-app is retained for compatibility.

A ServiceNow® demo and accelerator package for the **automotive and industrial manufacturing** industry.
It shows a team of AI agents turning hundreds of separately processed dealer warranty claims into
a **systemic failure finding**, a **traceable supplier**, a **contract-based recovery calculation**
and a **financial recovery that someone owns and tracks**.

> **Buyers:** Head of Warranty · Chief Quality Officer · CFO
> **Integration story:** ServiceNow ↔ manufacturing engineering ↔ SAP (ERP) ↔ supplier operations ↔ finance

---

## Business scenario

An EV manufacturer receives hundreds of warranty claims for the same electric-vehicle component.
Each dealer processes its claims separately, so nobody sees the pattern. The manufacturer needs to:

1. find out whether there is a **systemic component issue**,
2. identify the **responsible supplier and production batch**, and
3. **recover eligible costs** under the supplier quality agreement.

Supplier recovery is a real financial process. OEM annual reports discuss supplier recoveries
alongside warranty obligations.

## End-to-end flow

```
Dealer submits warranty claim
        ↓  Warranty Intake Agent         – validate completeness, total cost
AI identifies similar historical claims
        ↓  Failure Pattern Agent         – 87 similar claims, 12 dealers, systemic threshold exceeded
Component batch traced through ERP
        ↓  Component Traceability Agent  – serial → batch → plant → supplier (SAP PO / GR refs)
Supplier contract retrieved
        ↓  Contract Intelligence Agent   – recovery %, coverage window, covered codes, cap
Potential recovery calculated using business rules
        ↓  Recovery Agent                – eligible vs. ineligible claims, per supplier
Quality investigation initiated
        ↓  Quality Coordination Agent    – 8D investigation per supplier + containment
Warranty manager approves recovery request
        ↓  Approval (WISR Warranty Managers)
Supplier case created and financial recovery tracked
        ↓  Executive Insights Agent      – exposure, recovery rate, unresolved value, risks
```

The chain runs **automatically** when a claim is inserted with state *Submitted*
(async business rule), and **each agent can also be run on its own** in AI Agent Studio.

## Demo data (illustrative)

| Metric | Value |
|---|---|
| Historical warranty claims | **1,250** |
| Related component failures (HV Battery Coolant Pump, code CP-417) | **87** |
| Manufacturing facilities | **3** |
| Component suppliers | **2** |
| Simulated warranty exposure | **$435,000** |
| Potential supplier recovery | **$310,000** (71.3%) |

How the recovery is calculated (deterministic, so it is the same on every instance):

| Supplier | Claims | Eligible | Rule | Recovery |
|---|---|---|---|---|
| Voltaris Components GmbH | 73 | 66 | 80% of cost, 36 months from production. The 7 claims from batch VB-2303-C fall **outside coverage** | $280,000 |
| Kestrel Thermal Systems Inc. | 14 | 14 | 60% of cost, 30 months from production | $30,000 |
| **Total** | **87** | **80** | | **$310,000** |

All names, VINs, dealers and SAP references are **fictional**.

## Business KPIs

* Warranty investigation time
* Supplier recovery rate
* Repeat failure identification time
* Cost per claim
* Value of unresolved recovery opportunities

These are available from the **Executive Insights Agent** and 10 `WISR - …` reports.

## What's in the package

| Component | Count |
|---|---|
| Tables (`u_wisr_*`), 3 of them extend Task | 9 |
| Script include `WISRUtil` (the recovery engine) | 1 |
| Business rules | 6 |
| AI agents and agent tools (AI Agent Studio) | 7 + 8 |
| Application menu "Warranty Intelligence" with modules | 1 + 11 |
| Reports | 10 |
| System property `wisr.pattern.threshold` | 1 |

## Repository layout

```
update-set/   WISR_Warranty_Intelligence_Supplier_Recovery_v1.1.0.xml   ← import this
scripts/      02_seed_demo_data.js  03_reset_demo.js  04_verify_install.js  99_uninstall.js
src/          readable copies of the code (script include, business rules, agent tools, agent prompts)
docs/         INSTALL · USAGE · DEMO_SCRIPT · ARCHITECTURE · TROUBLESHOOTING
site/         human-friendly HTML: index · flow · demo (runbook) · aiux (AIUX app runbook) · cheatsheet · install
aiux-app/     seven-page AIUX (Lux) app: Command Center, Demo Guide, Submit Claim, Claims, Patterns, Recovery, Quality
```

## Quick start

> **Prefer a readable version?** Open **`site/index.html`** in a browser. You get an overview, the
> end-to-end flow, an interactive **demo runbook** (copy buttons, progress tracking and links that open each
> page on your instance), a printable numbers cheat sheet and the install guide. Each page is a single
> self-contained file that works offline.

1. **Import and commit** `update-set/WISR_…_v1.1.0.xml` (System Update Sets → Retrieved Update Sets → *Import Update Set from XML* → Preview → Commit).
2. Run **`scripts/02_seed_demo_data.js`** in *Scripts - Background*.
3. Run **`scripts/04_verify_install.js`**. Every line should say `PASS`.
4. Follow **[docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md)**.

Full instructions: **[docs/INSTALL.md](docs/INSTALL.md)**.

## AIUX app (optional)

Run the whole demo inside one purpose-built app at `/aiux/wisr-aiux/`. Submit a claim, watch the agents work,
approve recovery and record the cash on seven pages. See **[docs/AIUX_DEMO.md](docs/AIUX_DEMO.md)** or
**`site/aiux.html`**.

## Requirements

* A ServiceNow instance on **Xanadu or later**. It was built and tested on the **Australia** release.
* The **admin** role to import the update set and run background scripts.
* **AI Agent Studio (Now Assist)** for the 7 agents. Without it, the tables, engine, business rules,
  approvals, reports and the automatic end-to-end chain still work. Only the AI agent records are skipped
  when the update set is committed.

## Known limitations

* Global scope (an update set, not a scoped app). Everything is prefixed `u_wisr_` / `WISR` so it can be found and removed.
* SAP / ERP data is **simulated** in the Production Batch table. No live integration is included.
* The end-to-end chain uses business rules, not Flow Designer or agentic workflows, so it doesn't depend on any Now Assist SKU.
* AI agent **security controls** (user access and run-as identity) must be set up in AI Agent Studio on each instance.

## License

MIT. See [LICENSE](LICENSE). This is a demonstration asset, not a supported ServiceNow product.

## Hosted release files

- [Coding-agent handoff](AGENTS.md) and [release checks](docs/RELEASE-1.2.md)
- [Hosted application](aiux-hosted/) and [native Otto settings](docs/HOSTED.md#bind-otto)
- [Global update sets](update-set/) and [reproducible synthetic seed](scripts/02_seed_demo_data.js)
