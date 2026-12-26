# Warranty Intelligence: AIUX app

Seven-page AIUX (Lux) app for the WISR demo. Scope `x_snc_wisr`, basename `wisr-aiux`.

- **Pages:** `src/lux/pages/` (home, demo, submit, claims, patterns, recovery, quality)
- **Widgets:** `src/lux/widgets/` (command-center, claim-submit, recovery, patterns, demo-guide). They share one server script that calls `global.WISRUtil`.
- **Navigator menu:** `src/fluent/navigation.now.ts`
- **Access:** logged-in users can view; approvals are enforced server-side for *WISR Warranty Managers*.

Build and install: see [docs/AIUX_DEMO.md](../docs/AIUX_DEMO.md#install-the-aiux-app).

`AGENTS.md`, `GEMINI.md` and `.claude/` are guidance for coding agents from the scaffold; they don't affect the build.
