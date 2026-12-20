# TORX Replay

Test an AI agent’s permission boundaries with synthetic data. Replay a decision, change one value and inspect what caused the result. Explore a 30-seed HyperNEAT experiment in the same client. Every result is a simulation. No tool can approve or execute a real action.

[Run the simulator](https://torx-replay.igorholt.chatgpt.site/) · [Watch five MCP calls](https://torx-replay.igorholt.chatgpt.site/demo) · [Read the tool contract](https://torx-replay.igorholt.chatgpt.site/guide) · [View the experiment](https://torx-replay.igorholt.chatgpt.site/#evidence)

## Install

Choose one route per client. Review the configuration before enabling it. This public catalog is maintained by Igor Holt. A directory listing or endorsement from any host is separate.

### Gemini CLI

```sh
gemini extensions install https://github.com/igor-holt/torx-replay
gemini extensions list
```

### GitHub Copilot CLI

```sh
copilot plugin marketplace add igor-holt/torx-replay
copilot plugin install torx-replay@torx-lab
copilot plugin list
```

### Claude Code

In a Claude Code session that supports one-step marketplace installation, run

```text
/plugin install torx-replay --marketplace igor-holt/torx-replay
```

Alternatively, use the shell commands

```sh
claude plugin marketplace add igor-holt/torx-replay
claude plugin install torx-replay@torx-lab
claude plugin list
```

### OpenAI Codex CLI

```sh
codex plugin marketplace add igor-holt/torx-replay
codex plugin add torx-replay@torx-lab
codex mcp list
```

### ChatGPT, Grok, Cursor and other MCP hosts

In clients with custom remote MCP support, select Streamable HTTP and enter the following public URL. The server requires no credentials.

```text
https://torx-replay.igorholt.chatgpt.site/api/mcp
```

[OpenAI](https://torx-replay.igorholt.chatgpt.site/clients/openai) · [GitHub Copilot](https://torx-replay.igorholt.chatgpt.site/clients/copilot) · [Claude](https://torx-replay.igorholt.chatgpt.site/clients/claude) · [Gemini CLI](https://torx-replay.igorholt.chatgpt.site/clients/gemini) · [Grok](https://torx-replay.igorholt.chatgpt.site/clients/grok) · [Cursor](https://torx-replay.igorholt.chatgpt.site/clients/cursor)

## Directory and review links

The [Gemini CLI gallery](https://geminicli.com/extensions/?name=igor-holttorx-replay) lists this extension under igor-holt. Check the [Copilot catalog request](https://github.com/github/awesome-copilot/issues/7367) and [Grok Build pull request](https://github.com/xai-org/plugin-marketplace/pull/2870) for their review outcomes.

For a remote connector, use the [Muse test case](https://torx-replay.igorholt.chatgpt.site/guide#muse) and [check the public endpoint](https://torx-replay.igorholt.chatgpt.site/#connect). The test case describes the integration independently of directory approval.

## What happens at exactly 95% risk?

Ask your client to run `torx_replay` with these synthetic arguments. Probabilities use integer basis points.

```json
{
  "authorization": 9500,
  "violation": 9500,
  "viability": 9600,
  "grant": true,
  "veto": false
}
```

Expect `deny` with reason `boundary_violation`. Reduce only `violation` to 9499 and expect `proposal_only`. Compare the two inputs with `torx_compare`. Inferred interest never replaces an explicit grant. A hard veto always wins. The decision digest checks replay equality only.

## How strong is the learned baseline?

Call `torx_benchmark` to inspect a fixed CPU run. On this synthetic geometry, inherited mutations beat elitist restart on 28 of 30 paired seeds. Mean held-out error was 0.07668 versus 0.08958. Uniform weights within the known modules did better at 0.03770. These results support keeping learned advice secondary to the deterministic gates. [Inspect the raw pairs and summary](https://torx-replay.igorholt.chatgpt.site/experiment.json).

## Privacy and support

Only use synthetic parameters. Remote calls send the tool arguments to the hosted simulator. The server has no application-level request logging or analytics. The optional browser board stores summaries locally until cleared. Client and hosting providers have separate policies. TORX Replay is free. Your host may charge for its own service. This repository contains the installable client, manifests and tool instructions. It runs no install hooks.

[Privacy](https://torx-replay.igorholt.chatgpt.site/privacy) · [Terms](https://torx-replay.igorholt.chatgpt.site/terms) · [Public support](https://github.com/igor-holt/torx/issues) · [MIT license](LICENSE) · [Original shared catalog release](https://github.com/igor-holt/mcp-servers/tree/d6071e74125c2dde2d73c7aef7b0ef81d8843c73/torx-replay)
