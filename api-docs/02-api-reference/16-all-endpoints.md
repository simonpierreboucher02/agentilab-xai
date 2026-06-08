# All Endpoints

> A compact, single-page reference to every xAI API endpoint, its method, purpose, and a link to full docs.

Base URL: `https://api.x.ai/v1` (Anthropic SDK uses `https://api.x.ai`). Auth: `Authorization: Bearer $XAI_API_KEY`.

## Generation

| Method | Path | Purpose | Docs |
|--------|------|---------|------|
| `POST` | `/v1/chat/completions` | Chat (OpenAI-compatible). Primary endpoint. | [Chat completions](01-chat-completions.md) |
| `POST` | `/v1/responses` | Responses API (reasoning + output). | [Responses API](03-responses-api.md) |
| `POST` | `/v1/messages` | Messages API (Anthropic-compatible). | [Messages API](04-messages-anthropic-compat.md) |
| `POST` | `/v1/images/generations` | Generate images (Grok Imagine). | [Image generation](05-image-generation.md) |

## Models / catalog

| Method | Path | Purpose | Docs |
|--------|------|---------|------|
| `GET` | `/v1/models` | List models + per-token prices. | [Models endpoints](02-models.md) |
| `GET` | `/v1/language-models` | Rich text-model metadata (modalities, aliases, search price). | [Models endpoints](02-models.md) |
| `GET` | `/v1/image-generation-models` | Image-model metadata (`max_prompt_length`, `image_price`). | [Models endpoints](02-models.md) |

## Utilities

| Method | Path | Purpose | Docs |
|--------|------|---------|------|
| `POST` | `/v1/tokenize-text` | Tokenize a string → token IDs. | [Tokenize text](06-tokenize-text.md) |
| `GET` | `/v1/api-key` | Calling key metadata (redacted, ACLs, status). | [API key info](07-api-key-info.md) |

## Feature → parameter map (Chat Completions)

| Feature | How | Docs |
|---------|-----|------|
| Streaming | `"stream": true` | [Streaming](10-streaming.md) |
| Function calling | `tools: [{type:"function", ...}]` | [Tool use](08-tool-use-and-function-calling.md) |
| Server-side search / code | `tools: [{type:"web_search"}, {type:"x_search"}, {type:"code_interpreter"}]` | [Agent Tools](13-agent-tools-and-live-search.md) |
| Structured output | `response_format` | [Structured outputs](09-structured-outputs.md) |
| Vision | `content: [{type:"image_url", ...}]` | [Vision](11-vision-and-multimodal.md) |
| Reasoning | `reasoning_effort: "low"|"high"` | [Reasoning](12-reasoning.md) |

## Deprecated

| Feature | Status | Replacement |
|---------|--------|-------------|
| Live Search (`search_parameters`) | **Deprecated** | Agent Tools API (`web_search`/`x_search`) — [docs](13-agent-tools-and-live-search.md) |

## Quick reference card

```
POST /v1/chat/completions          # chat (primary)
POST /v1/responses                 # responses API
POST /v1/messages                  # anthropic-compatible
POST /v1/images/generations        # image gen
GET  /v1/models                    # model list + prices
GET  /v1/language-models           # rich text-model metadata
GET  /v1/image-generation-models   # image-model metadata
POST /v1/tokenize-text             # tokenizer
GET  /v1/api-key                   # key metadata
```

## Related

- [API design & authentication](../00-overview/03-api-design-and-auth.md)
- [Common parameters](14-common-parameters.md)
- [Errors & rate limits](15-errors-and-rate-limits.md)
