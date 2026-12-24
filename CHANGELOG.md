# Changelog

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
