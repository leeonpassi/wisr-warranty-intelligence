# WISR agent handoff

Use [the hosted installation runbook](docs/HOSTED.md) for the live Otto demo. The app to edit is aiux-hosted. Read its AGENTS.md and installed agent skills. aiux-app is retained for existing deployments and uses different IDs. Never move generated keys between the two.

Use a named, authorized non-production target. Record origin, alias, user, scope, baseline and change window. Building locally is independent of deployment. Do not print credentials or commit .now, private logs, customer data, raw conversations or screenshots. Keep existing ACLs. Never change global vendor properties to resolve a deployment error without separate owner authorization.

Release gate: clean install from package-lock, lint and build in aiux-hosted, then python3 scripts/check-release.py. Verify the named instance before any write. Preview update sets and stop on conflicts. Verify chat in an authenticated browser and reconcile every mutation independently. Do not retry an uncertain write until the business key is checked. Document evidence, skipped tests and rollback IDs outside the public tree. Never invoke uninstall or broad reset as part of normal verification.
