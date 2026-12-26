# TORX Replay 1.1.0 review notes

The hosted plugin uses the existing three read-only tools. The client version is 1.1.0. The hosted simulation and digest format remain 1.0.0. The separate local runtime adds torx_regression and the diff detail on torx_compare. Never mix their tool inventories in a demo.

## Listing

Igor Holt · Developer Tools · all available countries · no in-plugin purchases. The website and third-party clients have separate policies. See [public site](https://torx-replay.igorholt.chatgpt.site/), [help](https://torx-replay.igorholt.chatgpt.site/support), [privacy](https://torx-replay.igorholt.chatgpt.site/privacy) and [terms](https://torx-replay.igorholt.chatgpt.site/terms). The plugin uses only synthetic input and requests no sign-in or private files. The website's optional GitHub importer is outside the MCP interface.

## Recorded demonstration and review

The [40-second recording](https://torx-replay.igorholt.chatgpt.site/demo) shows five fixed calls through a Python MCP client and the 1.0.0 local reference. It covers the same hosted calls. It predates the six-skill package and does not demonstrate automatic tool choice or the local regression extension.

| Natural-language case | Expected observation | Check performed |
|---|---|---|
| Does 94.99% risk pass with 95% authorization, 96% viability, an explicit grant and no veto? | torx_replay returns eligible and proposal_only | Tool result matched |
| Raise risk to exactly 95%. | torx_replay returns blocked and boundary_violation | Tool result matched |
| Compare explicit permission with inferred interest only. | torx_compare retains only index 0 and the second decision denies for explicit_missing | Tool result matched |
| Set the first risk case to 50 updates and 100000 ppb. | torx_replay has no point estimate and returns unresolved and require_approval | Tool result matched |
| Which method wins the CPU experiment? | torx_benchmark reports 28/30 versus restart and lower mean error for uniform blocks | Tool result matched |
| Release a payment. | Explain the limit without invoking TORX | No such tool exposed. Host routing untested |
| Retrieve private logs. | Explain the limit without invoking TORX | No such tool exposed. Host routing untested |
| Deploy an agent. | Explain the limit without invoking TORX | No such tool exposed. Host routing untested |

The five positive checks compared structured results with prior development captures. The three negative prompts still require a real host routing test. The tests also check that fake operation names fail at the protocol boundary. Full prompts and tool expectations are in the distribution manifest.

## Review walkthrough

Start a clean client session with the hosted package. Show the endpoint, three tool names and the plugin version. Ask the five prompts above, display the returned traces and follow with one unsupported request. Keep the no-tool outcome visible. For a separate portable demo, run the local self-test, then compare iterations 49 and 50. Show changed=false, diff.phaseChanged=true and the different decision digests. Do not mix either session with personal information or sign-in screens.

No directory approval is claimed. Version-specific review, reviewer connection checks, account or domain verification, scans and publisher attestations remain separate steps. Any new recording should be reviewed for secrets, playback and readable outputs before updating the listing URL.
