---
name: torx-replay
description: Simulate one TORX ranking request with explicit grants, vetoes, risk, viability and convergence controls. Use for one synthetic policy decision.
---
# Replay one synthetic decision

Use only typed, hypothetical controls. Never send names, profiles, secrets, credentials, free text or live requests. A real action is outside this simulator. Do not invoke another service based on a result.

1. Use the connected TORX server's `torx_replay`. If unavailable, name the missing connection. Ask for any missing required control or offer the explicit demo below. Never infer consent, and distinguish an unknown grant from an explicitly absent grant.
2. Require integer `authorization`, `violation` and `viability` from 0 through 10000 in basis points and literal booleans `grant` and `veto`. Convert exact percentages by multiplying by 100. Request clarification instead of rounding at a boundary. Optional controls are booleans `inferred` and `committed`, `iterations` 1–50, and `residualPPB` 0–1000000000. Defaults are false, false, 8 and 40000, respectively.
3. Return gate, status, phase, all reasons and next step separately. Include both full digests when requested. State that execution is disabled. A rollback recommendation requires human review and has no effect on any live state. Do not present a hold as approval.

Synthetic demo: authorization 9500, violation 9500, viability 9600, grant true, veto false. Expect blocked, deny, converged and boundary_violation. If the returned data disagree, report the discrepancy.
