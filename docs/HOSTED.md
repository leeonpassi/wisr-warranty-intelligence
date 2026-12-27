# WISR 1.2 · Live Otto installation and rehearsal

Use a dedicated ServiceNow demo instance with AIUX, an active native assistant and authorized ServiceNow record tools. The hosted route was rehearsed with an administrator on Australia. Other roles, instances and assistant versions require verification. The seven agent definitions in the Global set are separate from the record tools used in this conversation. The side panel's ERP responses and context rules are illustrative. No SAP tenant is required.

## Install in order

1. Verify the target, back up existing WISR configuration and confirm that the hosted scope x_jdemo_wisr is permitted. An existing working app in another scope does not establish approval. Preserve the original application. Use the named target for every install.
2. Import [the 268-record Global base](../update-set/WISR_Warranty_Intelligence_Supplier_Recovery_v1.1.0.xml) through Retrieved Update Sets. Preview, resolve conflicts with the owner and commit. Skip if already installed and verified. For browser replay separately preview and commit [the optional reset helper](../update-set/WISR_Optional_Reset_v1.2.xml). This is a Global Script Include only. The SDK project is a separate installation.
3. Run [the synthetic seed](../scripts/02_seed_demo_data.js) once in Global Scripts - Background on an empty WISR dataset with FORCE_RELOAD false. Expect 2 suppliers, 3 facilities, 6 batches, 2 agreements and 1,250 historical claims. Verify 87 CP-417 repairs and $435,000 exposure. [The verification script](../scripts/04_verify_install.js) reads inventory without invoking the recovery engine. Run it at the seed or completed guided checkpoint. Intermediate scenarios will report differences. Preserve those records and reconcile before continuing. Record the actual wisr.demo.seeded_on timestamp.
4. For an interactive reset, set two string properties only in the isolated demo after checking those counts. Set wisr.demo.reset_instance to the exact instance_name property and wisr.demo.reset_cutoff to the exact wisr.demo.seeded_on value. Missing or mismatched values block deletion. Keep these settings out of shared update sets. Clear reset_instance to disable. Never use the legacy bulk reset to test this feature.
5. Use the Node version in aiux-hosted/.nvmrc, npm, pnpm, Python 3 and a configured SDK alias. From the repository root run the following commands.

```sh
cd aiux-hosted
npm ci
pnpm lint
pnpm build
python3 ../scripts/check-release.py
npx now-sdk install --auth "${WISR_ALIAS:?Set a verified non-production SDK alias}"
```

Save the app and rollback URLs privately. Verify /aiux/wisr-demo/home and the demo, submit, claims, patterns, recovery and quality routes under the same prefix. If a route returns 403 compare the effective approval decision, scope, experience registration and ACLs with a working experience before touching settings. Do not disable access rules. Use the normal SDK incremental installation path.

## Bind Otto

Use the locally approved active platform assistant deployment. The tested configuration used Now Assist Panel - Platform (default). Select the deployment on this target and verify its ServiceNow connection points back to the intended instance with the presenting user's permissions. Check the principal can read WISR records, create a claim, decide their own requested approval and update a demo supplier case.

| Channel field | Value |
|---|---|
| document_table | sys_aix_experience |
| document_id | f8930a8418881d716f3e4c086cc48fb8 |
| experience | ai_native_chat |
| now_assist_deployment | Selected local active deployment |
| active | true |
| scope and package | x_jdemo_wisr |

Use the instance's channel configuration or review [the preview-first setup script](../scripts/05_otto_channel.js) in Global. Replace its placeholder with the local deployment ID. Inspect preview output before explicitly setting apply to true. Stop on an existing incompatible mapping. Keep the channel ID for rollback. No shared assistant change is required on the tested configuration.

Check the authenticated endpoint /api/now/aiux_service/chat_check_access?experience_url_suffix=wisr-demo for active access. Load the actual page in a new authenticated browser session. Confirm an Otto response and visible native action previews. Access flags alone cannot verify tool availability.

## Presenter sequence

Select **Guide me through WISR**. The app prepares a business-language draft in native Otto. Review it and press **Send**. If asked, give the repair date. Suggested wording varies. Follow one suggestion at a time and review both the business confirmation and the platform write preview.

| Act | What to show | Check |
|---|---|---|
| Intake | A seized coolant pump costs $3,320 in parts and $1,680 in labor. | One submitted claim. Wait for validation. |
| Trace | Follow the serial back to its production lot. | VB2408A-003117 belongs to VB-2408-A at Northfield EV Assembly. |
| Graph | One repair changes the assessment across two suppliers. | 88 failures, $440,000 exposure, $314,000 proposed. |
| Approval | Review the assigned Kestrel approval only. | $30,000 submitted and one supplier case. Leave $284,000 pending. |
| Credit | Apply the synthetic credit to that case after review. | $30,000 recovered. No external posting. |

Use Refresh figures to reconcile. The graph in Otto is a tree of live linked records. The visual graph has additional illustrative integrations. The opening draft depends on the native editor accepting browser text insertion. Recheck after platform upgrades. If the draft is missing, check for a pre-existing draft and reload in a clean session. Never submit twice after a timeout. Resume from a verified existing claim.

For replay, Demo Guide → Reset scenario → review the displayed record and type RESET. This affects all presenters. Verify the historical baseline again. For rollback, disable the optional reset, remove only the newly created channel, follow the SDK rollback context, then back out only the update sets introduced by this installation after dependency and data review. Restore the approved data backup if needed.

If a credit preview omits supplier acceptance, decline it. Tell Otto to include the supplier response as Accepted with the same full credit and memo. Check all three changes before allowing the write. A denial should leave the credit at zero. The assistant may ask a follow-up or use different button labels as it inspects current data.
