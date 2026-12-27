# Installation guide

> **Live Otto edition 1.2** — [Install and rehearse the hosted experience](HOSTED.md). Use aiux-hosted for the guided conversation. The earlier aiux-app is retained for compatibility.

Estimated time: **10–15 minutes**.

## 1. Prerequisites

| Requirement | Notes |
|---|---|
| ServiceNow release | Xanadu or later. Built and tested on **Australia**. |
| Role | `admin` (to import update sets and run background scripts) |
| AI Agent Studio | Optional, but needed for the 7 AI agents. Check that the table `sn_aia_agent` exists (*System Definition → Tables*). |
| Instance type | Use a **sub-production / demo** instance. The package creates global-scope tables. |

## 2. Import the update set

1. Go to **System Update Sets → Retrieved Update Sets**.
2. Under *Related Links*, click **Import Update Set from XML**.
3. Choose `update-set/WISR_Warranty_Intelligence_Supplier_Recovery_v1.1.0.xml` and click **Upload**.
4. Open the retrieved set **WISR - Warranty Intelligence and Supplier Recovery v1.1.0** and click **Preview Update Set**.
5. Review any preview problems:

   | Problem | What to do |
   |---|---|
   | *Could not find a record in sn_aia_strategy …* or anything else about `sn_aia_*` | AI Agent Studio isn't installed. **Skip remote update** for those rows. Everything else will still work. |
   | *Found a local update that is newer* | Only happens if you installed before. **Accept remote update**. |

6. Click **Commit Update Set**.

> **Note:** Tables are created on commit. On a busy instance the commit can take 1–2 minutes.

## 3. Load the demo data

1. Go to **System Definition → Scripts - Background**. Make sure the scope is **global**.
2. Paste the contents of `scripts/02_seed_demo_data.js` and click **Run script**.
3. Expected output (last line):

   ```
   WISR seed: groups ok (current user added) | suppliers, facilities, batches, contracts ok |
   claims created 1250 (renumbered 1250); CP-417 = 87 claims / $435000
   ```

The seed script also:
* creates the groups **WISR Warranty Managers**, **WISR Quality Engineering** and **WISR Supplier Recovery**,
* adds **the user who runs it** to all three, so that user can approve recovery requests in the demo.

  To demo with other people, add them to *WISR Warranty Managers*.

## 4. Verify

Run `scripts/04_verify_install.js` in *Scripts - Background*. Expected output:

```
PASS  table u_wisr_supplier
…
PASS  CP-417 count and exposure  (87 claims / $435000)
PASS  workflow counts
ALL CHECKS PASSED
```

The verifier only reads records. It expects the seed or completed guided scenario. A mismatch can indicate a demonstration in progress. Do not reset to clear a failed check. Run the [offline engine tests](PHASE-0.md) separately.

## 5. Make the AI agents usable (AI Agent Studio only)

For each of the 7 `WISR …` agents in **AI Agent Studio → Create and manage → AI agents**:

1. Open the agent and go to **Define security controls**.
2. **User access**: add the roles that may use the agent (for example `admin`, or a custom `wisr_user` role).
3. **Data access**: choose the run-as identity (*dynamic user* is recommended) and approve the roles it needs
   to read and write the `u_wisr_*` tables.
4. **Save**. Optionally, use **Test** to run the agent with a prompt from [USAGE.md](USAGE.md).

The agents are marked *external discoverable* so they can be called through the AI Agent API for testing.
Turn that off on anything other than a demo instance.

## 6. Optional: tune the systemic threshold

`wisr.pattern.threshold` (default **25**) is the number of claims with the same component and failure code
that confirms a systemic issue. Change it in **sys_properties.list**.

## Upgrading

Import the newer XML and commit it over the top. Data isn't touched. If the seed script changed, rerun it
with `FORCE_RELOAD = true`, which deletes and reloads **all** WISR claims.

## Uninstalling

1. Open `scripts/99_uninstall.js` and set `CONFIRM = true`.
2. Switch your current update set to **Default**, so the deletions aren't captured.
3. Run it in *Scripts - Background*. It removes the data, tables, code, agents, menu, reports, properties and groups.

If a table can't be dropped by script, delete it under **System Definition → Tables** (the log says which).
