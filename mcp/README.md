---
title: xAI (Grok) MCP Server
featured: true
---

# xAI (Grok) MCP Server

> **One key. One protocol. The full Grok stack.**
> The xAI MCP server lets any MCP-capable agent (Claude Desktop, Claude Code, Cursor, and other clients) call **xAI's Grok models** — chat, reasoning, vision, image generation, and tokenization — through a single OpenAI-compatible interface, with typed errors, automatic retries, and strict key redaction.

This server speaks the **Model Context Protocol (MCP)** over **stdio**. It wraps the xAI REST API (`https://api.x.ai/v1`) and exposes **6 tools** that an agent can call directly.

---

## What it does

xAI's API is **OpenAI-compatible** for chat, and also exposes a `/responses` endpoint and an Anthropic-compatible `/messages` endpoint. Instead of wiring up an HTTP client, auth, retries, and redaction yourself, the MCP server brings the whole surface *inside your agent*:

- **Chat & reason** — `grok-4.3` and friends via an OpenAI-style Chat Completions call, with `reasoning_effort`, tool calling, and structured output.
- **Discover models** — list the catalog (chat / language / image models) with pricing, modalities, and aliases.
- **Generate images** — Grok Imagine (`grok-imagine-image`) text-to-image.
- **Tokenize text** — exact token ids and counts for a given model.
- **Inspect your key** — redacted key metadata and ACLs.
- **Reach anything** — a generic passthrough to *any* xAI endpoint (`/responses`, `/messages`, `/language-models`, …).

### Key feature

> **The full Grok stack — chat, reasoning, vision, image generation, tokenization — behind ONE OpenAI-compatible key, with typed errors and key redaction.**

---

## MCP vs. Skill

This package ships in two complementary forms. Use both together.

| Aspect | **MCP Server** (this doc) | **Agent Skill** |
|--------|---------------------------|-----------------|
| What it is | A running process exposing 6 callable tools over stdio | A markdown knowledge file teaching an agent *how* to use Grok well |
| Provides | Live API access (chat, models, image, tokenize, key, generic) | Workflows, model-selection strategy, cost/reasoning guidance, error recipes |
| Runtime | Node.js process launched by the MCP client | No process — read by the agent as guidance |
| When | You need the agent to actually call xAI | You want the agent to reason about *which* model, *how much reasoning*, *what to do on error* |
| Location | `content/xai/mcp/` | `content/xai/skill/` |

The MCP server is the **hands**; the skill is the **playbook**.

---

## The 6 tools

| # | Tool | Arguments | Mapped endpoint | Purpose |
|---|------|-----------|-----------------|---------|
| 1 | `xai_chat` | `model?`, `messages` or `prompt`, `system?`, `temperature?`, `max_tokens?`, `top_p?`, `tools?`, `tool_choice?`, `response_format?`, `reasoning_effort?` | `POST /chat/completions` | OpenAI-compatible chat / reasoning / vision |
| 2 | `xai_models` | `detail?` (`basic`/`language`/`image`) | `GET /models` · `/language-models` · `/image-generation-models` | Model catalog with pricing, modalities, aliases |
| 3 | `xai_image` | `prompt`, `model?`, `n?`, `response_format?` | `POST /images/generations` | Generate images with Grok Imagine |
| 4 | `xai_tokenize` | `text`, `model?` | `POST /tokenize-text` | Token ids + count for text |
| 5 | `xai_key` | *(none)* | `GET /api-key` | **Redacted** API-key metadata & ACLs |
| 6 | `xai_request` | `method?`, `path`, `body?` | *any endpoint* | Generic escape hatch (`/responses`, `/messages`, …) |

See [Tools Reference](docs/03-tools-reference.md) for full schemas, output shapes, and example I/O.

---

## Install

Install directly from AgentiLab. **No `git clone` required.**

### Option A — Prebuilt single-file bundle (Node only, recommended)

The fastest path. Downloads one self-contained ES module that needs only Node.js 18+.

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/xai.mjs -o xai-mcp.mjs
# Run with:
XAI_API_KEY=xai-your-key node xai-mcp.mjs
```

### Option B — One-command installer

```bash
curl -fsSL https://www.agentilab.ai/fetch/xai/install.sh | bash
```

The installer fetches the package, installs dependencies if needed, and prints the path to run. Full walkthrough in [Installation](docs/01-installation.md).

---

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `XAI_API_KEY` | **Yes** | — | Your xAI key (starts with `xai-`). Get one at <https://console.x.ai> |
| `XAI_API_BASE_URL` | No | `https://api.x.ai/v1` | API base URL (proxy / gateway override) |
| `XAI_TIMEOUT_MS` | No | `60000` | Per-request timeout in milliseconds |
| `XAI_MAX_RETRIES` | No | `3` | Retry attempts for `429`/`5xx`/timeout/network |
| `LOG_LEVEL` | No | `info` | Logging verbosity (`debug`, `info`, `warn`, `error`) |

> Never hardcode your key in source or config that lands in version control. Use the placeholder `xai-your-key` and inject the real value via your client's secret store. See [Security](docs/04-security.md).

---

## Claude Desktop config

Add this to your `claude_desktop_config.json` (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`):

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

A ready-to-edit copy lives at [`examples/claude-desktop-config.json`](examples/claude-desktop-config.json).

---

## Example tool calls

### Chat (default model `grok-4.3`)

```json
{
  "name": "xai_chat",
  "arguments": {
    "prompt": "Summarize the Model Context Protocol in one sentence.",
    "max_tokens": 120
  }
}
```

**Output (shape):**

```json
{
  "id": "chatcmpl-abc123",
  "model": "grok-4.3",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "The Model Context Protocol is an open standard that lets AI applications connect to external tools and data sources through a uniform interface." },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 16, "completion_tokens": 26, "total_tokens": 42 }
}
```

### Generate an image

```json
{
  "name": "xai_image",
  "arguments": { "prompt": "a watercolor fox reading a book", "n": 1 }
}
```

```json
{ "data": [ { "url": "https://.../image-0.png" } ] }
```

See the [examples folder](examples/) for chat, image-generation, and model-discovery walkthroughs.

---

## Default model & model ids

- The default chat model is **`grok-4.3`**. Override per call with the `model` argument.
- Image generation defaults to **`grok-imagine-image`**; a higher-quality variant is **`grok-imagine-image-quality`**.
- Use `xai_models` to fetch the **live catalog** (pricing, modalities, aliases) rather than hardcoding ids — the catalog evolves.

> **Live Search note.** xAI's old `search_parameters` (Live Search) is **deprecated** in favor of the Agent Tools API. Don't rely on `search_parameters`; for web/agentic tooling, reach the relevant endpoint via `xai_request`.

---

## Security — key redaction

The server treats your `xai-` key as a secret:

- It **redacts** any `xai-` token from logs and error messages, so the key never leaks into transcripts.
- The key is read only from the `XAI_API_KEY` environment variable — never accepted as a tool argument.
- `xai_key` returns only a `redacted_api_key` field plus metadata/ACLs — **never** the full key.

Details in [Security](docs/04-security.md).

---

## Troubleshooting (quick)

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| `401` unauthorized | Missing/invalid `XAI_API_KEY` | Set a valid key (`xai-...`) from <https://console.x.ai> |
| `403` / ACL error | Key lacks the endpoint's permission | Check `xai_key` ACLs; grant the scope in the console |
| `404` model not found | Wrong/stale model id | Verify with `xai_models` |
| `429` rate limited | Too many requests | Server retries with backoff; slow down |
| Timeout | Slow/large completion | Raise `XAI_TIMEOUT_MS` |

Full guide: [Troubleshooting](docs/08-troubleshooting.md).

---

## Documentation map

- [01 — Installation](docs/01-installation.md)
- [02 — Configuration](docs/02-configuration.md)
- [03 — Tools Reference](docs/03-tools-reference.md) *(featured)*
- [04 — Security](docs/04-security.md)
- [05 — Error Handling](docs/05-error-handling.md)
- [06 — Agent Usage](docs/06-agent-usage.md)
- [07 — Production Deployment](docs/07-production-deployment.md)
- [08 — Troubleshooting](docs/08-troubleshooting.md)
- Examples: [chat](examples/chat-example.md) · [image generation](examples/image-generation-example.md) · [model discovery](examples/model-discovery-example.md)

> Verification needed: confirm current model ids, pricing, and endpoint fields with <https://docs.x.ai>.
