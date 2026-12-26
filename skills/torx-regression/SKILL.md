---
name: torx-regression
description: Run a fixed 40-case TORX adversarial regression for veto precedence, absent grants, viability and convergence. Compare fresh output to reference digests.
---
# Adversarial regression

Use only the bundled synthetic cases. The [40-case reference](references/cases.json) lists inputs and expected fields in 20 ordered pairs. Expected data are never proof of a new run.

- When the selected server offers `torx_regression`, call it once. Set includeDigests to true only for the full ledger. Report pass, failures, counts, observations and changedWithoutStatus. If it returns an error, report it. Do not silently switch servers.
- On the hosted three-tool server, read the reference file. For each pair call `torx_compare` once using the two input objects, never the expected fields. Compare each side with its expected version, gate, status, phase, exact reasons, next, executionAuthorized and both digests. Compare the two sides' decision digests independently of changed. For a full repeatability check make two additional standalone `torx_replay` passes per case and compare the complete results. If constrained, report the executed case IDs, numerator, denominator and missing observations. Never claim 120 observations from comparisons alone.
- If the fixture file is inaccessible, report the missing reference. A smaller check can be offered explicitly. Do not fabricate a pass or use real data.
- Give counts, mismatched case IDs, changed fields, phase changes under an unchanged status, and all failed isolation checks. A full baseline has 21 denials, 12 holds and 7 proposals. Veto and absent-grant counts overlap. Status equality is insufficient to establish replay equality.

Execution is disabled. Never authorize an action, contact anyone, change settings or perform a rollback.
