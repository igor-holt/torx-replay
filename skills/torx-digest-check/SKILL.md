---
name: torx-digest-check
description: Check whether a TORX replay is repeatable across runs or a supplied reference, and distinguish input drift from decision drift.
---
# Check replay equality

Accept only synthetic policy controls and optional reference digests. Never upload a receipt, identity, key or raw log to a tool. Never take action on authority of a digest.

1. Validate required integer basis points (authorization, violation, viability) and two explicit booleans (grant, veto). Preserve optional inferred, committed, iterations and residualPPB exactly. Require a complete reference string of 64 lowercase hexadecimal characters for each claimed digest check. Do not fill in missing characters.
2. For a repeated check, make two separate `torx_replay` calls with identical controls. Record returned version, gate, status, phase, reasons, next, inputDigest, decisionDigest and executionAuthorized. Separately compare any supplied reference. Missing tools, incomplete outputs and tool errors are unverified.
3. Report input equality, decision equality and semantic field equality separately. Same input with different decisions is a discrepancy. Different inputs with equal decision digests can be expected. Check the full fields before drawing conclusions. If executionAuthorized is not strictly false, flag the result and stop.
4. Report how many actual calls returned, and label any comparison against saved data. Digests support equality checks only. Execution is disabled.
