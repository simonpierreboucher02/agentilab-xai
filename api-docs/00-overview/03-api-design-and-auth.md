# API Design & Authentication

> How the xAI API is structured, how requests and responses are shaped, and exactly how to authenticate.

## Base URL

```
https://api.x.ai/v1
```

All endpoints in this documentation are relative to that base. For the Anthropic-compatible Messages API, the SDK base URL is `https://api.x.ai` (the SDK appends `/v1/messages`).

## Authentication

Every request must carry a bearer token in the HTTP `Authorization` header:

```
Authorization: Bearer xai-...your-key...
```

- API keys **start with `xai-`**.
- Authentication is **header-only** — there is no query-parameter or cookie auth.
- Keys are created and managed in the [xAI Console](https://console.x.ai).

```bash
curl https://api.x.ai/v1/models \
  -H "Authorization: Bearer $XAI_API_KEY"
```

> **Warning:** Never embed a real key in client-side code, public repos, or URLs. If a key leaks, revoke it immediately in the console. See [Security & keys](../05-production-patterns/04-security-and-keys.md).

### Inspecting your key

`GET /v1/api-key` returns metadata about the calling key — redacted form, owning user/team, ACLs, and block/disable status. It never returns the full secret. See [API key info](../02-api-reference/07-api-key-info.md).

## Request format

- **Method:** `POST` for generation endpoints, `GET` for listing/metadata.
- **Content type:** `Content-Type: application/json` for POST bodies.
- **Body:** JSON. The required fields depend on the endpoint (e.g. `model` + `messages` for chat).

```json
{
  "model": "grok-4.3",
  "messages": [
    {"role": "system", "content": "You are concise."},
    {"role": "user", "content": "What is the capital of France?"}
  ]
}
```

## Response format

Successful responses are JSON with HTTP `200`. The Chat Completions response mirrors OpenAI:

```json
{
  "id": "...",
  "object": "chat.completion",
  "model": "grok-4.3",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Paris.",
        "reasoning_content": "...",
        "refusal": null
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 23,
    "completion_tokens": 2,
    "total_tokens": 25,
    "prompt_tokens_details": {"cached_tokens": 0},
    "completion_tokens_details": {"reasoning_tokens": 0},
    "num_sources_used": 0,
    "cost_in_usd_ticks": 12345
  },
  "system_fingerprint": "..."
}
```

xAI adds a few fields beyond standard OpenAI:

| Field | Meaning |
|-------|---------|
| `message.reasoning_content` | The model's reasoning trace (Grok reasoning models). |
| `usage.completion_tokens_details.reasoning_tokens` | Tokens spent on reasoning. |
| `usage.prompt_tokens_details.cached_tokens` | Cached prompt tokens (billed at the discounted rate). |
| `usage.num_sources_used` | Number of sources consulted by server-side search tools. |
| `usage.cost_in_usd_ticks` | Cost of the request in USD "ticks" (see [Models & pricing](04-models-and-pricing.md)). |

## API surfaces

| Surface | Endpoint | Shape |
|---------|----------|-------|
| Chat Completions | `POST /v1/chat/completions` | OpenAI-style `choices[].message` |
| Responses | `POST /v1/responses` | `output[]` array of `reasoning` + `message` items |
| Messages (Anthropic) | `POST /v1/messages` | Anthropic-style `content` blocks |
| Models | `GET /v1/models`, `GET /v1/language-models`, `GET /v1/image-generation-models` | Catalog listings |
| Images | `POST /v1/images/generations` | `data[]` of image URLs / b64 |
| Tokenize | `POST /v1/tokenize-text` | `token_ids[]` |
| API key | `GET /v1/api-key` | Key metadata |

Full table: [All endpoints](../02-api-reference/16-all-endpoints.md).

## Errors

Non-2xx responses return a JSON error body. The shape is usually:

```json
{ "error": "human-readable message" }
```

…and sometimes the nested OpenAI-style form:

```json
{ "error": { "message": "...", "type": "...", "code": "..." } }
```

| Status | Meaning |
|--------|---------|
| `400` | Bad request / deserialization error (malformed body, bad params). |
| `401` | Missing/invalid API key. |
| `403` | Authenticated but not permitted (blocked/disabled key, ACL). |
| `404` | Unknown endpoint or model. |
| `429` | Rate limit exceeded — back off and retry. |
| `5xx` | Server error — retry with backoff. |

Details and handling patterns: [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md).

## Idempotency, ordering & statelessness

The API is **stateless**: every chat request must send the full conversation in `messages`. There is no server-side session. (Prompt caching is transparent and does not change this contract.) Stream order is guaranteed within a single SSE response.

## Versioning

The API is versioned by the `/v1` path segment. Model behavior is versioned by model name and aliases (e.g. `grok-4.20-non-reasoning-latest`). Pin specific dated model names in production to avoid silent behavior changes.

## Next steps

- [Authentication (getting started)](../01-getting-started/02-authentication.md)
- [Models & pricing](04-models-and-pricing.md)
- [Common parameters](../02-api-reference/14-common-parameters.md)
