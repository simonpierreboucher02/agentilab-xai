# 07 — Production Deployment

Running the xAI MCP server reliably and cost-safely in production.

---

## Transport: stdio vs. container

The server speaks MCP over **stdio**. Two common deployment shapes:

### Local stdio (desktop / single-user)

The MCP client (Claude Desktop, Claude Code, Cursor) launches the server as a child process via `command` + `args`. Simplest setup; the key lives in the client's `env` block.

```json
{
  "mcpServers": {
    "xai": {
      "command": "node",
      "args": ["/absolute/path/to/xai-mcp.mjs"],
      "env": { "XAI_API_KEY": "xai-your-key" }
    }
  }
}
```

### Containerized stdio (servers / shared hosts)

Package the prebuilt bundle into a container and launch it as the stdio command. Inject the key from the orchestrator's secret store.

```dockerfile
FROM node:20-slim
WORKDIR /app
COPY xai-mcp.mjs ./
# XAI_API_KEY supplied at runtime, never baked into the image
ENTRYPOINT ["node", "xai-mcp.mjs"]
```

```bash
docker run --rm -i \
  -e XAI_API_KEY="$XAI_API_KEY" \
  -e XAI_MAX_RETRIES="3" \
  xai-mcp
```

> Use `-i` (interactive) so stdio stays connected. Do **not** bake the key into the image.

---

## Secrets

- Supply `XAI_API_KEY` from a **secret manager** (Vault, AWS/GCP Secrets Manager, Kubernetes Secret), injected as an env var at launch.
- Never commit the key; use `xai-your-key` in any tracked config.
- Use a **dedicated, least-privilege key** per deployment (grant only the ACLs that deployment needs) so a leak is bounded.
- Rely on the server's `xai-` redaction, and avoid `LOG_LEVEL=debug` in prod.

See [Security](04-security.md).

---

## Cost monitoring

| Mechanism | How |
|-----------|-----|
| Per-call usage | Read `usage` (`prompt_tokens`/`completion_tokens`/`total_tokens`) from each `xai_chat` response |
| Pre-flight estimate | `xai_tokenize` the input to estimate prompt tokens before a large call |
| Account/key | Track spend in the xAI console; verify the key/ACLs with `xai_key` |

Operational practices:

- **Always pass `max_tokens`** in `xai_chat` to bound output cost.
- **Use `reasoning_effort` sparingly** — it multiplies token usage.
- **Prefer `grok-imagine-image`** over the `-quality` variant unless quality justifies the higher per-image price.
- **Log model id + tokens** per call for auditing.

---

## Tuning

| Setting | Production guidance |
|---------|---------------------|
| `XAI_TIMEOUT_MS` | Raise for large `max_tokens`, high `reasoning_effort`, or image generation (e.g. `120000`) |
| `XAI_MAX_RETRIES` | `3` is sane; remember retries add latency and still bill on success |
| `LOG_LEVEL` | `info` or `warn` in prod; never `debug` on shared hosts |

---

## Health & readiness

- A successful `xai_key` call is a good liveness check (validates key + connectivity + ACLs).
- A tiny `xai_chat` (`max_tokens: 1`) is a deeper readiness probe.
- Track `429` frequency; sustained rate limiting may mean you need to slow down or request higher limits.

---

## Reliability

- Let the server handle `429`/`5xx`/timeout/network retries with backoff (`XAI_MAX_RETRIES`).
- For agentic or web-tool workflows, reach the appropriate endpoint via `xai_request` (recall: legacy `search_parameters` / Live Search is deprecated in favor of the Agent Tools API).
- Set generous `XAI_TIMEOUT_MS` for reasoning-heavy or image workloads to avoid premature timeouts.

See [Configuration](02-configuration.md) and [Error Handling](05-error-handling.md).

> Verification needed: confirm deployment/limit details with <https://docs.x.ai>.
