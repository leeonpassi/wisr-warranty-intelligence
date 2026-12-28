# WISR 1.3 release contents

Start with the [server runbook](ISOLATED.md), then the [hosted UI and dedicated Now Assist skill](W13-AIUX.md). The original demonstration is a control. Never import the ordinary candidate over it. Only use the isolated W13 package on a verified non-production target.

## Synthetic data

| File | Purpose |
| --- | --- |
| [W13.xml](../isolated/package/W13.xml) | Isolated Global server update set. Preview all 226 inserts. |
| [W13-seed.js](../isolated/package/W13-seed.js) | Authoritative guarded loader for empty W13 tables. Set the target placeholder only in a private copy. It creates groups, memberships and a synthetic reviewer. |
| [synthetic.json](../isolated/package/synthetic.json) | Offline inspection snapshot of 1,250 claims, two suppliers, three facilities, two contracts and six batches. Join references against fixture_id. Never import this snapshot alongside the seed. |
| [Dealer event](../aiux-hosted/src/lux/utils/claim.js) | One prefilled claim for the trigger. The staged replay supplies the current repair date. Verify coverage dates before a later rehearsal. |
| [Repair notes](../tests/repair-notes.json) | Synthetic evidence examples. Benchmark direct skill and panel separately. |

The snapshot uses local references and excludes system accounts, credentials, sessions and instance records. The seed has 87 CP-417 failures totaling $435,000. The dealer event adds $5,000. Verify $314,000 proposed, one $30,000 case and $284,000 pending. Keep the second proposal as a control. The simulated credit is internal only.

## Offline verification from a clean extraction

Use Python 3.10+ and Node as pinned in aiux-hosted/.nvmrc. Run from the extracted root. No model, SDK login or instance is required for these checks.

```sh
node scripts/export-demo.cjs
node --test tests/*.test.cjs
python3 scripts/build-candidate.py
python3 scripts/check-isolated.py
cmp build/W13.xml isolated/package/W13.xml
cmp build/W13-seed.js isolated/package/W13-seed.js
python3 scripts/w13-ui.py
```

For a reviewed change regenerate the snapshot with `node scripts/export-demo.cjs --write` and replace the packaged XML and loader with the corresponding verified build outputs. Review the diffs, run the full release gate and commit. Create a new archive from clean Git HEAD with `python3 scripts/package.py build/w13-release.zip` and verify it with `python3 scripts/package.py --verify build/w13-release.zip`. The full repository includes legacy material for compatibility. The archive does not provision licensing, role grants for real users, hosted skill IDs or provider access.
