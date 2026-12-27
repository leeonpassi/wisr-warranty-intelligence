# WISR 1.3 · ServiceNow Now Assist validation

**Decision · Hold in-place rollout.** The candidate keeps assistance off by default and uses ServiceNow Now Assist only. The prior benchmark belongs to a different provider and dataset. The current comparison uses the same 40 synthetic repairs for both panel prompts. No hosted provider credentials, instance identifiers or conversation transcripts are included here.

## What changed

WISR previously rejected positive evidence describing an immobile or stuck impeller, a frozen shaft or a rotor that cannot turn. The validator now recognizes those expressions and checks word boundaries. Explicit exclusions, free rotation and uncertain reports require manual coding. Suggestions never post a recovery request.

| One batch per prompt | Supported confirmed | False positives | Four-class errors |
|---|---:|---:|---:|
| Now Assist panel, baseline prompt | 16/16 | 0/24 | 0/40 |
| Now Assist panel, guided prompt | 16/16 | 0/24 | 0/40 |
| Guided responses through prior validator, revision 62fbf7f | 12/16 | 0/24 | — |
| Guided responses through candidate validator | 16/16 | 0/24 | — |

This is a 25 percentage point improvement in supported suggestion recall on the fixture. The raw model comparison was a tie. The system must return the correct supporting sentence as well as the right code. The other 24 records include eight each for negation, uncertainty and unrelated faults. These are authored development cases, with vocabulary reflected in the guards. The result is not a production estimate. Repeat on independent, adjudicated notes before enabling assistance. No paired analyst time study was conducted.

## Reproduce without changing WISR

1. Run scripts/verify-candidate.sh with the pinned Node version. It builds the hosted package, runs regressions and replays synthetic amounts. It performs no model invocation.
2. Run `node scripts/eval/now-assist.cjs baseline` and `node scripts/eval/now-assist.cjs guided`. Each exports 40 permuted sentence arrays without labels. Use separate empty Now Assist conversations. Do not invoke record tools. Save only the returned JSON arrays privately under build/.
3. Run `node scripts/eval/now-assist.cjs score build/assist-guided.json`. The scorer rejects missing IDs, duplicate predictions and unsupported indexes. Repeat with the baseline result. For the prior validator comparison, pass the original WISRUtil from revision 62fbf7f to the exported score function.
4. Generate a temporary script with `python3 scripts/preview-check.py "$WISR_ALIAS" build/assist-guided.json` where WISR_ALIAS is the verified instance name. Review the output before execution. It selects only calculation, serial, date, arithmetic and evidence methods from the generated XML. It checks one existing CP-417 pattern and replays the synthetic predictions in memory. It neither installs application records nor calls the older, mutating preview.
5. For route checks set NODE_PATH to the directory containing Playwright. From aiux-hosted run `node ../scripts/read-only-routes.cjs "$WISR_ALIAS" "$WISR_ORIGIN"`. The probe requires a matching SDK profile and reports only route checks. Slow screens may require a second read. Optional positional route names limit the check.

## Deployment boundary

The panel and the server skill are independent. The panel benchmark uses an authenticated native assistant conversation. It does not establish which foundation model served it. The candidate's single-note server path requires Quality Engineering membership, wisr.assist.enabled set to true, and wisr.assist.config pointing to an approved active Now LLM or Now LLM LTS Generic Prompt configuration. No default-provider fallback is allowed. The skill execution identity must have permission. Disabled, denied and malformed responses return manual review. Do not grant broad permissions or bundle instance-specific configuration in the release.

Keep the prior demo intact. A successful read-only preview does not prove update-set import, ACL behavior, form submission, approval transitions or settlement writes. Rehearse those in isolation with named test users and a restore point. Preserve the existing group, data and workflow state on the demonstration instance.
