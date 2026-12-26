# Verification record, 26 December 2026

The portable package uses the synthetic rank evaluation and benchmark data from the TORX Replay 1.0.0 release. The distribution does not include a journal, approval endpoint or live account connectors. The 40 cases were extracted from three matching observations per input. The regression reference is a comparison target, not an independent implementation. Recompute using the included tests.

| Check | Evidence and limits |
|---|---|
| Recorded suite | 40 unique synthetic inputs, 20 single-variable comparisons, two standalone passes. 40 distinct input digests and 26 distinct decision digests. |
| Hosted plugin | Replayed the 20 comparisons again. All 40 sides agreed on the pinned fields. Five fixed review tool calls matched earlier development captures. |
| Portable regression | 21 deny, 12 require_approval, 7 proposal_only. All 120 observations matched their paired and repeated results. The suite checks prior input and decision digests. |
| Changed flag | Pairs 7, 8, 10, 13, 14, 15, 17, 18, 19 and 20 have different decision digests despite an unchanged status. The 1.0.0 comparator implements status-only changed. |
| Node tests | Nine tests passed on Node 24.24.0, including 2,592 combinations of authorization, risk, viability, residual, iteration count, veto, grant, inference and prior commitment. |
| Independent client | Python MCP 1.29.0 negotiated 2025-11-25 over stdio, loopback HTTP and the worker process on loopback. Each exercised the full suite, 30 seed lookups and invalid input checks. |
| Codex | An isolated local marketplace installed the plugin with six skills and registered the remote URL. The live public connection test discovered three tools and reproduced the denial digest. |
| Unconfirmed | Cowork, Claude Code, Gemini, Grok, Cursor and VS Code were not exercised end to end. No live Runpod deployment or image build. No marketplace review or host-level routing certification. |

The benchmark is a fixed synthetic CPU measurement. Inheritance beat restart on 28 of 30 seeds. Uniform blocks had lower mean held-out MSE than either arm. No training or energy measurement was performed here.

## Test inputs and integrity

- [Pinned vectors and expected fields](../skills/torx-regression/references/cases.json)
- [Recorded experimental data](../server/results/experiment.json)
- [Portable protocol tests](../tests/client.py)
- [Policy and integrity checks](../tests/portable.test.mjs)

The server checks both fixture digests when it starts. To check the whole unpacked bundle on a system with GNU coreutils, run `sha256sum -c SHA256SUMS` from its root. Obtain archive checksums from a trusted copy of the release. These checks do not prove authenticity or grant authority.
