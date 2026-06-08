# 02 — Configuration

This page covers every environment variable the xAI MCP server reads, and how to configure it per MCP client.

---

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `XAI_API_KEY` | **Yes** | — | Your xAI key (starts with `xai-`). Sent as `Authorization: Bearer <key>`. Get one at <https://console.x.ai>. |
| `XAI_API_BASE_URL` | No | `https://api.x.ai/v1` | Override the API base URL (proxy, gateway, or self-hosted relay). |
| `XAI_TIMEOUT_MS` | No | `60000` | Per-request timeout in milliseconds. Increase for slow/large completions or reasoning runs. |
| `XAI_MAX_RETRIES` | No | `3` | Number of automatic retries on `429`, `5xx`, timeout, and network failures (exponential backoff). |
| `LOG_LEVEL` | No | `info` | Logging verbosity: `debug`, `info`, `warn`, `error`. `debug` shows request lifecycle (key always redacted). |

---

## Base URL override

By default the server talks to `https://api.x.ai/v1`. Set `XAI_API_BASE_URL` to route through a proxy, a regional gateway, or a self-hosted relay:

```json
"env": {
  "XAI_API_KEY": "xai-your-key",
  "XAI_API_BASE_URL": "https://your-proxy.example.com/v1"
}
```

> A custom base URL will see your key and traffic. Use HTTPS and only point at endpoints you trust.

---

## Robustness settings

| Setting | What it controls | Tuning advice |
|---------|------------------|---------------|
| `XAI_TIMEOUT_MS` | How long a single HTTP call may take | Raise to `120000`+ for large `max_tokens`, high `reasoning_effort`, or image generation; lower for snappy failure detection |
| `XAI_MAX_RETRIES` | Retries on `429`/`5xx`/timeout/network | `3` is a good default; raise cautiously — each retry costs latency, and successful retries still bill tokens |

The server validates inputs, applies the timeout, retries transient failures with backoff, returns **typed errors** (auth / validation / rate_limit / timeout / server / network), and **redacts `xai-` keys** from every log line and error message. See [Error Handling](05-error-handling.md).

---

## Per-client configuration

### Claude Desktop

`claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "xai": {
      "command": "node",
      "args": ["/absolute/path/to/xai-mcp.mjs"],
      "env": {
        "XAI_API_KEY": "xai-your-key",
        "XAI_MAX_RETRIES": "3",
        "XAI_TIMEOUT_MS": "60000"
      }
    }
  }
}
```

Restart the app after editing.

### Claude Code

Add the server via CLI or config — conceptually identical: a `command` (`node`), `args` (path to `xai-mcp.mjs`), and an `env` block carrying `XAI_API_KEY`.

```bash
claude mcp add xai -- node /absolute/path/to/xai-mcp.mjs
```

Then set `XAI_API_KEY` in the environment used to launch Claude Code, or in the MCP entry's `env`.

### Cursor / generic MCP host

Any MCP host that supports stdio servers can launch this one:

```jsonc
{
  "command": "node",
  "args": ["/absolute/path/to/xai-mcp.mjs"],
  "env": { "XAI_API_KEY": "xai-your-key" }
}
```

---

## Prebuilt vs. installer paths

| Install | `command` | `args` |
|---------|-----------|--------|
| Prebuilt bundle | `node` | `["/absolute/path/to/xai-mcp.mjs"]` |
| Installer output | `node` | path printed by `install.sh` |

Prefer **absolute paths** in client config so the server launches regardless of working directory.

---

## Secrets handling

- Inject `XAI_API_KEY` from your client's secret store or environment — **never** commit the real key.
- In shared/example configs, always use the literal placeholder `xai-your-key`.
- The server redacts `xai-` tokens from logs, but you are responsible for keeping the config file out of version control.

See [Security](04-security.md) and [Production Deployment](07-production-deployment.md).

> Verification needed: confirm env defaults and base URL with <https://docs.x.ai>.
