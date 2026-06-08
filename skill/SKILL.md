---
name: xai
description: "Use the xAI (Grok) API for chat, reasoning, vision, image generation, and tokenization via an OpenAI-compatible endpoint."
---

# xAI (Grok) Skill

A playbook for using the xAI MCP server well: pick the right Grok model, run chat/reasoning/vision/image calls reliably, control cost, and handle errors. Use imperative voice; follow these steps exactly.

---

## 1. Name

`xai` — skill for the xAI (Grok) MCP server (OpenAI-compatible chat, reasoning, vision, image generation, tokenization; one `xai-` key).

## 2. Purpose

Enable an agent to use **Grok** through **one API key** (`xai-...`) and an **OpenAI-compatible interface**. Use this skill to choose models, run chats and image generation, estimate cost with tokenization, and keep spend and errors under control.

## 3. When to use xAI

Use xAI when you need:

- **Grok chat / reasoning** — strong general and reasoning-capable models via `xai_chat` (set `reasoning_effort` for hard problems).
- **Vision** — analyze images by passing `image_url` parts in `messages`.
- **Image generation** — text-to-image with Grok Imagine via `xai_image`.
- **Tokenization** — exact token counts via `xai_tokenize` to estimate cost/context.

## 4. When NOT to use xAI

Skip xAI and use another provider when:

- The task needs a **capability Grok doesn't offer** (e.g. a specific provider-only feature or modality).
- You have a **contractual / data-residency** requirement that mandates a different provider.

## 5. Environment

| Variable | Required | Purpose |
|----------|----------|---------|
| `XAI_API_KEY` | **Yes** | Key starting with `xai-`, from <https://console.x.ai> |
| `XAI_API_BASE_URL` | No | Override base URL (default `https://api.x.ai/v1`) |
| `XAI_TIMEOUT_MS` | No | Per-request timeout (default `60000`) |
| `XAI_MAX_RETRIES` | No | Retries on `429`/`5xx`/timeout/network (default `3`) |

Never put the real key in tracked files; use `xai-your-key`.

### Install (no git clone)

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/xai.mjs -o xai-mcp.mjs
XAI_API_KEY=xai-your-key node xai-mcp.mjs
```

Or: `curl -fsSL https://www.agentilab.ai/fetch/xai/install.sh | bash`

## 6. Operations (6 tools)

| Tool | Use it to |
|------|-----------|
| `xai_chat` | Generate text / reason / analyze images / call tools (primary tool) |
| `xai_models` | List the catalog (`detail`: `basic`/`language`/`image`) — pricing, modalities, aliases |
| `xai_image` | Generate images with Grok Imagine |
| `xai_tokenize` | Count tokens for text (cost/context estimate) |
| `xai_key` | Check **redacted** key metadata + ACLs |
| `xai_request` | Call any other endpoint (`/responses`, `/messages`, `/language-models`) |

## 7. Model selection

- **Default chat:** `grok-4.3`. Override per call with `model`.
- **Reasoning:** keep `grok-4.3` and set `reasoning_effort: "high"`, or pick a dedicated reasoning variant from `xai_models`.
- **Vision:** confirm a model's `input_modalities` include images via `xai_models`.
- **Images:** `grok-imagine-image` (fast/cheap) or `grok-imagine-image-quality` (better).
- **Discover, don't hardcode:** the catalog changes; use `xai_models` to confirm ids.

## 8. Chat workflow

- Use `prompt` (+ optional `system`) for quick one-shots, or `messages` for full control.
- **Always set `max_tokens`** to cap output cost.
- Set `reasoning_effort` only when the task genuinely needs multi-step reasoning.
- For vision, add an `image_url` content part; for tools, pass `tools`/`tool_choice`; for JSON, pass `response_format`.
- Read `model` and `usage` from the response.

## 9. Cost control (CRITICAL)

- **Always set `max_tokens`.**
- **Use `reasoning_effort` sparingly** — it multiplies token usage.
- **Pre-count** large inputs with `xai_tokenize`.
- **Prefer `grok-imagine-image`** over `-quality` unless quality justifies the cost.
- **Cache** results; don't re-ask identical prompts.

## 10. Reliability

- Let the server **retry** `429`/`5xx`/timeout/network with backoff.
- Raise `XAI_TIMEOUT_MS` for reasoning-heavy or image calls.
- For agentic/web tooling, reach the endpoint via `xai_request` — legacy `search_parameters` (Live Search) is **deprecated** in favor of the Agent Tools API.

## 11. Error handling

Errors return `{ isError: true, content: [{ type: "text", text: <json> }] }`. Parse the JSON and read `error.type`.

| `error.type` / case | Reaction |
|---------------------|----------|
| `auth` (`401`) | Fix `XAI_API_KEY`; do not retry blindly |
| `auth` (`403`) | Key lacks ACL; grant scope in console; check `xai_key` |
| `validation` (`400`) | Fix args (e.g. provide `messages` or `prompt`) |
| `rate_limit` (`429`) | Back off; let server retries run |
| `timeout` | Raise `XAI_TIMEOUT_MS`; retry once |
| `server` (`5xx`) / `network` | Retry later; server already backed off |

## 12. Security

- **Never expose the `xai-` key** in output, logs, or files. The server redacts it; you must too.
- Use a **least-privilege** key (grant only needed ACLs).
- `xai_key` returns only `redacted_api_key` — never the full key.

## 13. Agent checklist

- [ ] Chose a model (default `grok-4.3`; confirmed via `xai_models` when unsure).
- [ ] Set `max_tokens`.
- [ ] Used `reasoning_effort` only when needed.
- [ ] Confirmed modality for vision/image tasks.
- [ ] Handled `auth`/`validation`/`rate_limit`/`timeout` errors.
- [ ] Did not expose the key.
- [ ] Cited model id + usage tokens.

## 14. Example workflows

- **Simple chat:** [recipes/simple-chat.md](recipes/simple-chat.md)
- **Vision understanding:** [recipes/vision-understanding.md](recipes/vision-understanding.md)
- **Image generation:** [recipes/image-generation.md](recipes/image-generation.md)

## 15. Common mistakes

| Mistake | Fix |
|---------|-----|
| Stale/wrong model id | Confirm via `xai_models` |
| No `max_tokens` | Always cap output |
| Cranking `reasoning_effort` for trivial tasks | Use default effort |
| Sending an image to a text-only model | Check `input_modalities` first |
| Exposing the key | Never print `xai-...` |
| Relying on `search_parameters` | Deprecated — use Agent Tools API via `xai_request` |

## 16. Maintenance

- The catalog changes; re-discover models rather than hardcoding ids.
- Rotate the key if it may have leaked.
- Re-read [reference/best-practices.md](reference/best-practices.md) when behavior drifts.

> Verification needed: confirm current model ids and pricing with <https://docs.x.ai>.
