# Phase 0 · Baseline and regression tests

This phase adds a repeatable offline baseline and replaces the install verifier's temporary pattern and broad cleanup with read-only inventory checks. The financial engine, authorization behavior, AIUX source, update sets and reset helper remain unchanged.

## Reproduce from a clean checkout

Use the Node version pinned in aiux-hosted/.nvmrc. The engine suite uses only built-in Node modules. Run from the repository root.

```sh
node --test tests/phase0.test.cjs
(cd aiux-hosted && npm ci && pnpm lint && pnpm build)
python3 scripts/check-release.py
```

The second command installs locked dependencies and regenerates local hosted output. No SDK installation or instance credentials are needed. Check the exit status of every command before proceeding.

## Release manifest

| Artifact | Reference |
|---|---|
| Starting revision | 026e42f · hosted release 1.2 |
| Base | Global v1.1.0 XML, 268 records, WISRUtil, six business rules, seven agents and eight tools |
| Optional training reset | v1.2 XML, one WISRDemoReset include. Keep disabled outside isolated training. |
| Hosted application | aiux-hosted 1.0.0, x_jdemo_wisr, /aiux/wisr-demo/home, seven pages, 13 packaged ACLs |
| Local tools | Node 24.14.1, AIUX 23.41.7, SDK 4.15.0, npm lockfile, pnpm, Python 3 |
| Data | scripts/02_seed_demo_data.js with seed 417 and FORCE_RELOAD false. Threshold property 25. |
| Access | The seed enrolls its executing user in three WISR groups. Use separate identities to test real role separation. Verify agent run-as settings separately. |

The existing release checker compares packaged Script Includes and hosted metadata. It now also checks executable source parity for all six business rules and eight tool wrappers. It does not compare a deployed instance to local XML.

## Financial checkpoints

| Fixture | Total / CP-417 | Exposure | Voltaris | Kestrel | Proposed |
|---|---:|---:|---:|---:|---:|
| Seed | 1,250 / 87 | $435,000 | 66 of 73 eligible, $280,000 | 14 of 14, $30,000 | $310,000 |
| One more qualifying repair | 1,251 / 88 | $440,000 | 67 of 74 eligible, $284,000 | 14 of 14, $30,000 | $314,000 |

Seven VB2303C repairs are excluded. The added repair has $4,000 parts and $1,000 labor. The expected proposal delta is $4,000. Separately, the settlement test checks the $30,000 case limit and closing rule. The completed guided checkpoint has one accepted supplier case, two investigations and one pending approval. The proposed balance after recovery is $284,000.

## Test boundaries

The in-memory fixture runs trusted local scripts with a fixed clock. Each fixture is discarded after use. It runs the real seed, pattern detection, recovery calculation, claim-total rule and settlement rollup. Two independent financial replays exercise recalculation. A separate 24-to-25 fixture isolates the threshold transition. The added claim uses an already resolved batch. The settlement rule is invoked explicitly. No automatic business-rule scheduling, UI, ACL, approval routing, concurrency or model execution is emulated.

Four tests named **known risk** deliberately characterize unsafe behavior. Passing means the defect remains reproducible. Replace each expectation with the desired invariant when its fix lands.

| Current behavior | Required regression after implementation |
|---|---|
| Missing or invalid creation flag selects writes | Phase 1 rejects malformed requests without writes |
| Preview persists eligibility and pattern totals | Phase 1 asserts unchanged domain records |
| Missing or reversed dates yield zero or negative months | Phase 2 holds ambiguous terms for review |
| Incomplete, untraced input reaches recovery with a systemic stub | Phase 2 blocks financial participation until corrected |

## Instance gate

Use the [hosted installation runbook](HOSTED.md) on a named disposable target. Keep private evidence outside the repository. Record target, user, scope, window, restore point and preflight inventory. Stop if a prior demo exists. Do not clear it to obtain a passing checkpoint.

Run the read-only verifier after seed and again after the completed guided journey. Intermediate states intentionally fail the checkpoint comparison. A fresh installation must also verify separate dealer, analyst, assigned manager and finance identities, authenticated chat, supplier totals and unchanged unrelated records. Repeat from a second clean fixture. Record conflicts and rollback references privately. A local build alone does not certify the instance gate.

**Rollback** Revert this phase's repository commit if necessary. No application data migration is included. Do not execute the former verifier against a populated instance.
