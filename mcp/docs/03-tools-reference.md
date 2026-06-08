---
title: Tools Reference
featured: true
---

# 03 — Tools Reference

The xAI MCP server exposes **6 tools**. Each maps to an xAI REST endpoint under the base `https://api.x.ai/v1`. All requests authenticate with `Authorization: Bearer <XAI_API_KEY>`. Every tool's output is **redacted** so `xai-` keys never leak, and errors surface as a typed envelope (see [Error Handling](05-error-handling.md)).

| # | Tool | Mapped endpoint |
|---|------|-----------------|
| 1 | [`xai_chat`](#1-xai_chat) | `POST /chat/completions` |
| 2 | [`xai_models`](#2-xai_models) | `GET /models` · `/language-models` · `/image-generation-models` |
| 3 | [`xai_image`](#3-xai_image) | `POST /images/generations` |
| 4 | [`xai_tokenize`](#4-xai_tokenize) | `POST /tokenize-text` |
| 5 | [`xai_key`](#5-xai_key) | `GET /api-key` |
| 6 | [`xai_request`](#6-xai_request) | *any endpoint* |

---

## Error envelope (all tools)

When a tool fails, it returns:

```json
{ "isError": true, "content": [ { "type": "text", "text": "{\"error\":{\"type\":\"auth\",\"message\":\"...\"}}" } ] }
```

The `text` is a JSON string carrying a typed error (`auth` / `validation` / `rate_limit` / `timeout` / `server` / `network`). Any `xai-` token is redacted from the message.

---

## 1. `xai_chat`

**Description.** Send an OpenAI-compatible chat completion request to a Grok model. Supports reasoning (`reasoning_effort`), tool calling, structured output, and vision (image content parts in `messages`).

**When to use.** Any time you want the agent to *generate* text, reason, analyze images, or call tools — the primary tool.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | No | Model id. Default `grok-4.3`. |
| `messages` | array | One of `messages`/`prompt` | OpenAI chat messages: `[{ "role": "system"|"user"|"assistant", "content": "..." }]`. For vision, `content` may be an array of text + `image_url` parts. |
| `prompt` | string | One of `messages`/`prompt` | Convenience: a single user message. Combined with `system` if provided. |
| `system` | string | No | System prompt (prepended as a `system` message). |
| `temperature` | number | No | Sampling temperature (0–2). |
| `max_tokens` | number | No | Cap on output tokens (controls cost). |
| `top_p` | number | No | Nucleus sampling. |
| `stream` | boolean | No | Ignored in MCP (always non-streaming). |
| `tools` | array | No | OpenAI-style tool/function definitions for tool calling. |
| `tool_choice` | string \| object | No | Tool-selection policy (`auto`, `none`, or a specific tool). |
| `response_format` | object | No | Structured output, e.g. `{ "type": "json_object" }` or a JSON schema. |
| `reasoning_effort` | string | No | Reasoning budget hint for reasoning-capable models (e.g. `low`/`high`). |

> Provide **either** `messages` **or** `prompt`. `prompt` (+ optional `system`) is the quick path; `messages` gives full control.

**Output shape** (OpenAI-compatible):

```json
{
  "id": "chatcmpl-...",
  "model": "grok-4.3",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "..." },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0 }
}
```

**Example input (prompt shorthand):**

```json
{
  "name": "xai_chat",
  "arguments": {
    "prompt": "Name three uses of MCP.",
    "system": "You are concise.",
    "max_tokens": 150,
    "temperature": 0.3
  }
}
```

**Example input (messages + reasoning):**

```json
{
  "name": "xai_chat",
  "arguments": {
    "model": "grok-4.3",
    "messages": [
      { "role": "user", "content": "A train leaves at 3pm going 60mph. Explain when it arrives 150 miles away." }
    ],
    "reasoning_effort": "high",
    "max_tokens": 400
  }
}
```

**Example input (vision):**

```json
{
  "name": "xai_chat",
  "arguments": {
    "messages": [
      { "role": "user", "content": [
        { "type": "text", "text": "What is in this image?" },
        { "type": "image_url", "image_url": { "url": "https://example.com/photo.jpg" } }
      ] }
    ],
    "max_tokens": 200
  }
}
```

**Example output:**

```json
{
  "id": "chatcmpl-7f1c",
  "model": "grok-4.3",
  "choices": [
    { "index": 0, "message": { "role": "assistant", "content": "1) Tool access for agents. 2) Connecting LLMs to data sources. 3) Standardizing app-to-model integration." }, "finish_reason": "stop" }
  ],
  "usage": { "prompt_tokens": 22, "completion_tokens": 31, "total_tokens": 53 }
}
```

**Common errors:** `401` (bad key), `403` (missing ACL), `404` (unknown model), `429` (rate limit), `400` (validation, e.g. neither `messages` nor `prompt`).

---

## 2. `xai_models`

**Description.** Fetch the model catalog with pricing, modalities, and aliases. The `detail` argument selects which catalog.

**When to use.** To discover available models, compare prices, or check modalities (text/vision/image) before calling `xai_chat` or `xai_image`.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `detail` | string | No | `basic` → `GET /models`; `language` → `GET /language-models`; `image` → `GET /image-generation-models`. Default `basic`. |

**Output shape (illustrative):**

```json
{
  "data": [
    {
      "id": "grok-4.3",
      "input_modalities": ["text"],
      "output_modalities": ["text"],
      "aliases": ["grok-4"],
      "prompt_text_token_price": 1.25,
      "completion_text_token_price": 2.50
    }
  ]
}
```

**Example input:**

```json
{ "name": "xai_models", "arguments": { "detail": "language" } }
```

**Common errors:** `401` (bad key), `403` (ACL).

---

## 3. `xai_image`

**Description.** Generate images with **Grok Imagine** (text-to-image).

**When to use.** When the task asks for an illustration, concept art, or any generated image.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `prompt` | string | **Yes** | The image description. |
| `model` | string | No | Default `grok-imagine-image`. Use `grok-imagine-image-quality` for higher quality. |
| `n` | number | No | Number of images to generate. |
| `response_format` | string | No | `url` (default) or `b64_json`. |

**Output shape:**

```json
{ "data": [ { "url": "https://.../image-0.png" } ] }
```

With `response_format: "b64_json"`, each entry carries `b64_json` instead of `url`.

**Example input:**

```json
{
  "name": "xai_image",
  "arguments": {
    "prompt": "a watercolor fox reading a book under a maple tree",
    "model": "grok-imagine-image",
    "n": 1,
    "response_format": "url"
  }
}
```

**Common errors:** `401` (bad key), `403` (ACL), `400` (bad prompt/params), `429` (rate limit).

---

## 4. `xai_tokenize`

**Description.** Tokenize text against a model's tokenizer and return token ids and a count.

**When to use.** To estimate cost/context usage before a chat, or to inspect how text is split.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `text` | string | **Yes** | The text to tokenize. |
| `model` | string | No | Tokenizer/model id. Default `grok-4.3`. |

**Output shape (illustrative):**

```json
{
  "token_ids": [1820, 2718, 318, 257, 1332],
  "count": 5
}
```

**Example input:**

```json
{ "name": "xai_tokenize", "arguments": { "text": "Hello, Grok!", "model": "grok-4.3" } }
```

**Common errors:** `401` (bad key), `400` (missing `text`).

---

## 5. `xai_key`

**Description.** Inspect the API key currently in use: its metadata and ACLs. **Output is redacted** — it returns a `redacted_api_key` field and never the full key string.

**When to use.** To verify the key works, check which ACLs/scopes it has, and confirm connectivity (liveness check).

**Input schema:** *(none)*

**Output shape (illustrative, redacted):**

```json
{
  "redacted_api_key": "xai-****",
  "name": "agentilab-mcp",
  "acls": ["api-key:model:*", "api-key:endpoint:*"],
  "api_key_blocked": false,
  "api_key_disabled": false,
  "team_blocked": false
}
```

**Example input:**

```json
{ "name": "xai_key", "arguments": {} }
```

**Common errors:** `401` (bad key).

---

## 6. `xai_request` (generic escape hatch)

**Description.** Call **any** xAI endpoint not covered by the dedicated tools. The server prepends the base URL, attaches the auth header, and applies the same robustness (timeout, retries, redaction, typed errors).

**When to use.** For endpoints like `/responses` (xAI's responses API), `/messages` (Anthropic-compatible), `/language-models`, or any future endpoint.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `method` | string | No | HTTP method, `GET` or `POST`. Default `GET`. |
| `path` | string | **Yes** | Endpoint path relative to base, e.g. `/responses`, `/messages`, `/language-models`. |
| `body` | object | No | JSON request body (for `POST`). |

**Output shape:** the raw JSON returned by the endpoint.

### Example A — the responses API

```json
{
  "name": "xai_request",
  "arguments": {
    "method": "POST",
    "path": "/responses",
    "body": { "model": "grok-4.3", "input": "Write a haiku about autumn." }
  }
}
```

### Example B — Anthropic-compatible messages endpoint

```json
{
  "name": "xai_request",
  "arguments": {
    "method": "POST",
    "path": "/messages",
    "body": {
      "model": "grok-4.3",
      "max_tokens": 200,
      "messages": [ { "role": "user", "content": "Hello!" } ]
    }
  }
}
```

### Example C — list language models via the generic tool

```json
{
  "name": "xai_request",
  "arguments": { "method": "GET", "path": "/language-models" }
}
```

**Common errors:** mirrors the underlying endpoint — `400`, `401`, `403`, `404`, `429`, `5xx`.

---

## Status codes (summary)

| Code | Meaning |
|------|---------|
| `400` | Validation / bad request |
| `401` | Missing/invalid API key |
| `403` | Key lacks the required ACL/scope |
| `404` | Unknown model or endpoint |
| `429` | Rate limited (server retries with backoff) |
| `5xx` | Server error (server retries with backoff) |

See [Error Handling](05-error-handling.md).

> Verification needed: confirm exact field names per endpoint with <https://docs.x.ai>.
