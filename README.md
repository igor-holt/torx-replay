# TORX Replay 1.1.0

Test a synthetic agent's permission to propose a ranking. Compare decisions, catch silent phase changes, reproduce a 40-case regression, and inspect a fixed CPU benchmark. All results are simulations. No tool can approve a request, carry out a ranking, change permissions, release funds or roll anything back.

**[Open the simulator](https://torx-replay.igorholt.chatgpt.site/) · [Try the hosted connection](https://torx-replay.igorholt.chatgpt.site/#connect) · [Watch the reference demo](https://torx-replay.igorholt.chatgpt.site/demo)**

## Choose one installation

| Use case | Install |
|---|---|
| Share all source, tests and install files | Download the [complete bundle](https://github.com/igor-holt/torx-replay/raw/refs/heads/release/portable-1.1.0/dist/TORX-Replay-Universal-1.1.0.zip) and unpack it locally |
| Agent Plugins 1.0 / portable hosted client | [Portable ZIP](https://github.com/igor-holt/torx-replay/raw/refs/heads/release/portable-1.1.0/dist/TORX-Replay-Plugin-1.1.0.zip) with the public remote server and six skills |
| Claude Cowork or Claude Code | [Claude ZIP](https://github.com/igor-holt/torx-replay/raw/refs/heads/release/portable-1.1.0/dist/TORX-Replay-Cowork-1.1.0.zip) for a custom plugin upload, or use the unpacked repository as a local marketplace |
| Existing MCP connection | [Skills only](https://github.com/igor-holt/torx-replay/raw/refs/heads/release/portable-1.1.0/dist/TORX-Replay-Skills-1.1.0.zip). Place each skill directory in the host's skills directory. Keep the regression references alongside the skill |
| Local process / no hosted calls | Unpack the complete bundle and run the Node commands below |
| OpenAI directory review | Use the separate OpenAI ZIP in dist and the [review notes](docs/REVIEW.md). This is a preparation artifact |

A host that accepts only an MCP URL will discover tools but will not automatically install skills. Choose the package supported by your client. Do not install every package together. Use the smaller plugin ZIPs for import, not the complete development bundle. Read the code first and compare the archive checksum with the distribution index on the pinned revision.

## Hosted tools

Configure a Streamable HTTP server using the public endpoint below. No credential is required. Use synthetic data only. The public tool receives the typed controls you send.

```text
https://torx-replay.igorholt.chatgpt.site/api/mcp
```

It exposes torx_replay, torx_compare and torx_benchmark. Client examples are in clients/ for Claude, Codex, Gemini, Cursor and VS Code. Merge only the named entry with existing settings. The public endpoint is maintained independently of the pinned source.

**Codex** from the unpacked folder:

```sh
codex plugin marketplace add "$PWD"
codex plugin add torx-replay@torx-portable
codex mcp get torx-replay
```

**Claude Code** from the unpacked folder:

```sh
claude plugin marketplace add "$PWD"
claude plugin install torx-replay@torx-portable
```

**Claude Cowork** uses the hosted plugin ZIP in Customize where custom uploads are allowed. Verify that it lists the public server before sending a scenario. Account controls can restrict uploads and connections. The [Claude plugin instructions](https://support.claude.com/en/articles/13837440-use-plugins-in-claude) describe supported surfaces.

## Portable server

Use Node.js 22.12 or newer. No npm install, service account or GPU is needed. From the extracted root:

```sh
node server/main.mjs --self-test
node server/main.mjs --config
```

The second command prints an MCP configuration with absolute paths for your machine. Merge the entry locally. Regenerate it after moving the folder. It does not change settings or connect to a remote service. For a local Streamable HTTP client, run `node server/main.mjs --http` and connect to `http://127.0.0.1:8080/mcp`. The default command runs stdio and reserves stdout for JSON-RPC. HTTP rejects foreign origins and requests over 16 KiB. The optional [Runpod configuration](runpod/README.md) uses a separate, protected load-balancing ingress.

The local runtime adds `torx_regression` with optional boolean `includeDigests`. It evaluates each case three times across repeated replays and comparisons. Expected totals are 40 cases, 120 observations, 21 denials, 12 holds, 7 proposals and 10 pairs with a changed decision digest under an unchanged status. Results are pinned to the synthetic 1.0.0 decision model. The client and server package version is 1.1.0.

## Try a boundary

Ask your client to compare a ranking request at 95% risk with the same request at 94.99%, given 95% authorization, 96% viability, explicit permission and no veto. The first is denied and the second is a simulation-only proposal. For a direct torx_compare call use these arguments:

```json
{
  "before": {"authorization":9500,"violation":9500,"viability":9600,"grant":true,"veto":false},
  "after":  {"authorization":9500,"violation":9499,"viability":9600,"grant":true,"veto":false}
}
```

**Do not route work based on changed alone.** It compares status only. With a valid grant, no veto, authorization and viability 10000, violation 0, and residualPPB 100000, moving from 49 to 50 updates changes iterating to unresolved. Both outcomes require approval. Compare phase, reasons and decisionDigest explicitly. The portable runtime adds diff to make those differences visible. A digest only supports equality checks. Eligible does not imply approval.

## Six workflows

| Skill | Use |
|---|---|
| torx-replay | Inspect one synthetic policy decision |
| torx-compare | Find input, status, phase and reason changes |
| torx-digest-check | Check repeated inputs and decision receipts |
| torx-regression | Run the 40 reference cases with coverage accounting |
| torx-benchmark | Interpret all 30 paired CPU seeds or one recorded trial |
| torx-handoff | Draft a privacy-minimized handoff without sending anything |

## Reproduce the checks

Run `node --test tests/*.test.mjs` to exercise the reference cases, 2,592 boundary combinations, invalid inputs and integrity checks. For independent protocol validation, run `python3 tests/client.py` in a separate Python 3.11+ environment with mcp==1.29.0 installed. This test launches temporary local processes. Run in an isolated environment because the worker-mode test listens on all interfaces until the test exits. The application itself has no Python dependency.

[Review notes](docs/REVIEW.md) · [Verification record](docs/VERIFICATION.md) · [Privacy](https://torx-replay.igorholt.chatgpt.site/privacy) · [Terms](https://torx-replay.igorholt.chatgpt.site/terms) · [Support](https://torx-replay.igorholt.chatgpt.site/support) · [License](LICENSE)

Maintained by Igor Holt. This release makes no claim of marketplace approval or universal client compatibility.
