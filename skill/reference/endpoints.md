# Reference — Endpoints (the 6 tools)

The xAI MCP server exposes 6 tools, each mapping to an xAI REST endpoint under `https://api.x.ai/v1`. For full schemas and example I/O, see the MCP [Tools Reference](../../mcp/docs/03-tools-reference.md).

---

| Tool | Args | Endpoint | Use |
|------|------|----------|-----|
| `xai_chat` | `model?`, `messages` or `prompt`, `system?`, `temperature?`, `max_tokens?`, `top_p?`, `tools?`, `tool_choice?`, `response_format?`, `reasoning_effort?` | `POST /chat/completions` | Generate text / reason / vision / tools (primary) |
| `xai_models` | `detail?` (`basic`/`language`/`image`) | `GET /models` · `/language-models` · `/image-generation-models` | List catalog (pricing, modalities, aliases) |
| `xai_image` | `prompt`, `model?`, `n?`, `response_format?` | `POST /images/generations` | Generate images (Grok Imagine) |
| `xai_tokenize` | `text`, `model?` | `POST /tokenize-text` | Token ids + count |
| `xai_key` | — | `GET /api-key` | **Redacted** key metadata + ACLs |
| `xai_request` | `method?`, `path`, `body?` | any endpoint | Generic escape hatch |

---

## `xai_chat`

The workhorse, OpenAI-compatible. Provide **either** `messages` **or** `prompt` (+ optional `system`). Add `reasoning_effort` for hard problems, `tools`/`tool_choice` for tool calling, `response_format` for structured output, and `image_url` content parts for vision. Returns `id`, `model`, `choices[].message`, and `usage`.

## `xai_models`

Discovery. `detail` selects the catalog: `basic` (`/models`), `language` (`/language-models`), or `image` (`/image-generation-models`). Read modalities, pricing, and aliases.

## `xai_image`

Text-to-image with Grok Imagine. `model` defaults to `grok-imagine-image`; `response_format` is `url` or `b64_json`.

## `xai_tokenize`

Tokenize `text` against a model's tokenizer (default `grok-4.3`). Returns token ids and a count — use it to estimate cost/context.

## `xai_key`

Returns **redacted** key metadata and ACLs (`redacted_api_key`, never the full key). Use it as a liveness check and to diagnose `403` ACL errors.

## `xai_request` (generic)

Call any endpoint not covered above. Common uses:

- `POST /responses` — xAI's responses API.
- `POST /messages` — Anthropic-compatible messages endpoint.
- `GET /language-models` — raw model list.

```json
{ "name": "xai_request", "arguments": { "method": "POST", "path": "/responses", "body": { "model": "grok-4.3", "input": "Hi" } } }
```

> The legacy `search_parameters` (Live Search) is **deprecated** in favor of the Agent Tools API; reach agentic/web endpoints via `xai_request`.

---

## Pointer to API docs

For authoritative request/response shapes and new endpoints, see the official API docs.

> Verification needed: confirm endpoint paths and fields with <https://docs.x.ai>.
