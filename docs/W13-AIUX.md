# W13 hosted review and Now Assist

This extends [the isolated server installation](ISOLATED.md). The original demo uses a different application, route, utility and tables. W13 uses the Global W13Util service and the x_jdemo_w13 AIUX app at `/aiux/w13-demo/home`. Only synthetic test data is supported. Platform task and approval infrastructure remains shared.

## Build and install

1. Record the named target, window and baseline privately. Verify the original seven routes and W13 server fixture. Run the pinned Node release gate per the server runbook.
2. Generate the project with `python3 scripts/w13-ui.py` from the repository root. Use a clean build workspace. This reuses the hosted pages, widgets, theme and package lock. Only this app's independent SDK keys in `isolated/keys.ts` belong here. Reset is disabled. Confirm the target allows the selected scope before installation.
3. Run `npm ci`, `pnpm lint` and `pnpm build` in `build/w13-ui`. Check the metadata for disjoint record identities. Use the verified SDK alias with `pnpm run deploy --auth "$WISR_ALIAS"` for initial installation. Record rollback details separately. A successful initial install does not establish incremental install rights. Stop on third-party restrictions. Do not change vendor settings.
4. If no W13 claim list exists, review and run `isolated/claim-list.js` once in Global. It copies only the original default column names and order to the isolated table after schema checks. Verify ten columns and visible T13 numbers.

## Evidence skill

In AI Skill Kit create **W13 Repair Evidence** using Now LLM Service and Now LLM Generic. Restrict invocation to admin for the demo, restrict inherited roles to snc_internal and use only one mandatory string input named `sentences`. Use the exact prompt in `isolated/prompt.txt`. No record, search or tool inputs are needed. Verify the grounded prompt, run secured positive and negated cases, finalize and publish only that prompt. The template name in this installation remains Incident Summarization v1. Confirm the skill identity and actual prompt text. No broad assistant discovery or AI Admin Hub rollout is needed for the tested server call.

Supply the capability and skill configuration IDs privately as W13_CAPABILITY and W13_SKILL_CONFIG. Generate the guarded binding with `python3 scripts/w13-skill.py` after building the isolated XML. Inspect `build/W13-bind.js` privately and run only against the matching clean W13 server version. It checks both skill records and compares the installed utility against the base before writing. For an existing binding reconcile the installed version first. Do not replay the base installation.

The widget sends the description to W13Util. The adapter checks admin and W13 Quality Engineering membership, masks common identifiers and sends only a sentence array to the dedicated skill. It parses the model_output envelope and reuses the existing evidence validator. A suggestion requires a matching quote. A refusal, malformed response or unsupported result keeps manual entry available. The check does not submit a claim or commit a code. Masking is incomplete for free text, so do not use real repair notes.

## Regression

Run `node --test tests/*.test.cjs` and the normal release gate. From aiux-hosted with Playwright on NODE_PATH, execute the following against an authenticated non-production alias.

```sh
node ../scripts/read-only-routes.cjs "$WISR_ALIAS" "$WISR_ORIGIN"
W13_CHECK=1 W13_INFERENCE=1 node ../scripts/read-only-routes.cjs "$WISR_ALIAS" "$WISR_ORIGIN"
```

The second command uses hosted inference and generates service logs. It checks positive and negative quotes without submitting a claim. Compare original counts, stages, modification counters and balances. Use the separate empty-fixture workflow rehearsal only on a clean dataset. Never reset a completed rehearsal to run UI tests.

Review private rollback identifiers before any change. Revert the W13 utility change before retiring its dedicated skill. Review dependencies on the W13 list and isolated SDK installation independently. Leave the original application and its records intact.

## Recorded checks

The pinned release gate passed 24 tests, including redaction boundaries, unsupported evidence, user checks and clause offsets. The isolated lint and production build passed. Both sets of seven routes returned HTTP 200 with expected content across checks after adding the W13 list layout. Some repeat headless sessions timed out waiting for components. The authenticated claim form returned CP-417 and the supporting quote for the original dealer note and a short positive. A ruled-out seizure quoted the negative sentence without offering a code. The current skill was tested on these examples, not on the full earlier panel benchmark.

The existing settled fixture retained one pattern, two investigations, two requests and one case in each namespace. The full write path was previously replayed in W13. This phase checked evidence through the deployed form and reconciled the existing workflow state without resubmitting a claim, approving a request or posting a second credit memo.
