# Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Preview errors mentioning `sn_aia_agent`, `sn_aia_tool`, `sn_aia_agent_config` or `sn_aia_strategy` | AI Agent Studio isn't installed or activated | *Skip remote update* on those rows and commit. Everything except the agents will work. To add the agents later, activate AI Agent Studio and import the XML again. |
| Seed script says *claims already present – skipped* | It has run before | Leave it, or set `FORCE_RELOAD = true` (deletes **all** WISR claims) |
| Seed script times out in Scripts - Background | Busy instance (1,250 inserts) | Run it again. Master data is upserted. If claims were partly created, set `FORCE_RELOAD = true` |
| New claim stays *Submitted* with no pattern | The async business rule hasn't run yet, or the claim was inserted with business rules turned off | Wait 5–10 seconds and reload. Check **System Logs → All** for `WISR processNewClaim`. Check the rule *WISR - Analyze new dealer claim* is active. Imports must run business rules. |
| Claim validated but Batch / Supplier empty | The serial prefix doesn't match a batch | Use a serial that starts with a batch prefix: `VB2408A-`, `VB2409B-`, `VB2303C-`, `KT241007-` |
| Pattern created but no recovery requests | Claim count is below `wisr.pattern.threshold` | Lower the property or add claims |
| No approval in *Pending My Approval* | Your user isn't in **WISR Warranty Managers** | Add the user to the group, run `03_reset_demo.js`, then submit the claim again |
| Approving doesn't create a supplier case | The recovery request wasn't in *Pending approval* | Check the stage. The rule only acts on Pending approval → Approved |
| Agent says it has no access / returns nothing | Agent security controls aren't configured | AI Agent Studio → agent → *Define security controls* (user access and data access) |
| Agent invents numbers | The model is answering without calling the tool | Make sure the tool is linked (Agent → Tools). The instructions already say "use only tool output". Rerun. |
| Report shows no data | The report was made by another user / roles | Open the report, *Sharing* → Everyone, Save |
| Numbering starts at WREC0001005 after reset | Number counter cached | Reset again, or ignore. It's cosmetic |
| Verify script: *warranty managers have members FAIL* | The seed wasn't run, or was run by another user | Add the demo user to *WISR Warranty Managers* |

## Logs

```javascript
// Scripts - Background
var l = new GlideRecord('syslog'); l.addQuery('message', 'CONTAINS', 'WISR'); l.orderByDesc('sys_created_on'); l.setLimit(20); l.query();
while (l.next()) gs.info(l.sys_created_on + ' ' + l.message.substring(0, 300));
```

## Full reset

`scripts/03_reset_demo.js` resets the demo. To rebuild the data from scratch, set `FORCE_RELOAD = true` in
`02_seed_demo_data.js`.
