# Changelog

## 1.0.2 (2026-12-24)

* Added `site/`: self-contained HTML pages for the overview, end-to-end flow, interactive demo runbook, cheat sheet and install guide
* The demo runbook and cheat sheet link to every page used in the demo (menu path, navigator shortcut, and an Open button for the configured instance)
* No functional changes to the update set or scripts

## 1.0.1 (2026-12-24)

* Fix: ungrouped `GlideAggregate` totals now call `setGroup(false)`. Before this, the executive summary, the batch failure count (PPM) and the verify script could report the total of one record instead of all records.

## 1.0.0 (2026-12-24)

Initial release.

* 9 tables (`u_wisr_*`), 3 extending Task with the number prefixes WREC / WSCS / WQI
* `global.WISRUtil` recovery engine
* 6 business rules for the end-to-end flow: intake → pattern → traceability → recovery → quality → approval → supplier case → financial tracking
* 7 AI agents and 8 script tools (AI Agent Studio)
* "Warranty Intelligence" application menu (11 modules) and 10 KPI reports
* Deterministic demo data: 1,250 claims, 87 related failures, $435,000 exposure, $310,000 recoverable
* Scripts to seed, reset, verify and uninstall
* Claim numbering is based on the highest existing `WC-` number, not the record count, so it's safe after deletions
