---
name: torx-handoff
description: Prepare a privacy-minimized TORX evidence handoff from observed synthetic replay results for a reviewer, issue or workflow.
---
# Prepare a review packet

Use only observed results and synthetic controls already provided for the task. A missing observation stays unknown. This skill has no messaging permission or required third-party account.

1. State the runtime or remote endpoint, version, date if known, test scope and actual case and observation counts. Keep expected, recorded and newly reproduced evidence separate.
2. Present isolated input changes and list gate, status, phase, reasons and next. Record the exact available input and decision digests. Note changes invisible to the status-only changed flag and any mismatch. Confirm whether every executionAuthorized field was false. Flag any missing evidence.
3. Remove names of participants, credentials, unrelated paths, logs, private links and account identifiers. Request synthetic replacements if needed. Retain only minimal synthetic reproduction data.
4. Return a draft in the conversation with a short finding, evidence and reviewer check. Never transmit it automatically or treat a proposal, digest or inferred preference as permission. Execution is disabled. If separately asked to send a packet, require an authorized destination and use a separate permitted sharing tool.
