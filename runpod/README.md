# Optional Runpod load-balancing worker

The supplied Node service is CPU-only. No GPU, model download, database, key or external service is needed for a local run. The public connector already reaches the hosted simulator. Use a separate worker only if you need a controlled copy of the portable server.

## Test on your machine

From the bundle root with Node.js 22.12 or newer, run `node server/main.mjs --self-test`. Use `node server/main.mjs --http` for local clients. For container testing from the same root:

```sh
podman build --platform linux/amd64 -f runpod/Containerfile -t localhost/torx-replay:1.1.0 .
podman run --rm --read-only --cap-drop=all --security-opt=no-new-privileges -p 127.0.0.1:8080:8080 localhost/torx-replay:1.1.0
```

In a second terminal:

```sh
curl -fsS http://127.0.0.1:8080/ping
curl -fsS -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  --data '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"torx_regression","arguments":{}}}' \
  http://127.0.0.1:8080/mcp
```

Expect a healthy ping, pass=true, 40 cases, 120 observations and executionAuthorized=false. Test initialization and tool discovery separately with the SDK check in the parent README.

## Operator settings

| Setting | Value |
|---|---|
| Worker type | Load balancing HTTP with a custom image |
| Image | Push the tested linux/amd64 image to your registry and deploy its immutable registry digest |
| Application | Node process started by the Containerfile, all interfaces inside the container |
| Port and probe | PORT=8080, PORT_HEALTH=8080, HTTP 8080, GET /ping |
| MCP path | POST /mcp, stateless JSON response |
| Suggested initial limits | Minimum 0 and maximum 1 worker, subject to provider support and budget |
| Data | Synthetic requests only, no volumes or keys in the image |

The worker expects a protected ingress. It does not authenticate incoming traffic itself. Keep it behind the provider's authenticated edge with TLS, explicit access controls, rate limits and a budget cap. Never distribute a Runpod account key or add it to an MCP configuration in this bundle. Browser-origin requests to worker mode are rejected. Use a server-side MCP client. Provider controls and client support for authenticated connections vary. Test the deployed URL from outside the worker before sharing it and disable unused infrastructure. There is no automatic provisioning in this package.

[Runpod load balancing documentation](https://docs.runpod.io/serverless/load-balancing/overview)
