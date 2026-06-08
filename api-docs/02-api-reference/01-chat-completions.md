# Chat Completions

> `POST /v1/chat/completions` — the primary, OpenAI-compatible endpoint for generating text with Grok.

## Endpoint

```
POST https://api.x.ai/v1/chat/completions
```

Headers: `Authorization: Bearer $XAI_API_KEY`, `Content-Type: application/json`.

## Minimal request

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | Model name, e.g. `grok-4.3`. |
| `messages` | array | ✅ | Conversation turns (see below). |
| `max_tokens` | int | — | Max output tokens (incl. reasoning). |
| `temperature` | number | — | Randomness, typically `0`–`2`. Default ~1. |
| `top_p` | number | — | Nucleus sampling. |
| `stream` | bool | — | If `true`, stream SSE chunks. |
| `stop` | string/array | — | Stop sequence(s). |
| `seed` | int | — | Best-effort deterministic sampling. |
| `n` | int | — | Number of choices to generate. |
| `presence_penalty` | number | — | Penalize repeated topics. |
| `frequency_penalty` | number | — | Penalize repeated tokens. |
| `logprobs` / `top_logprobs` | bool/int | — | Token log-probabilities. |
| `response_format` | object | — | Structured outputs (JSON Schema / object). |
| `tools` | array | — | Function tools and/or server-side Agent Tools. |
| `tool_choice` | string/object | — | Force/auto/none tool selection. |
| `reasoning_effort` | string | — | `low` or `high` (reasoning models). |
| `user` | string | — | Stable end-user identifier. |

Full descriptions: [Common parameters](14-common-parameters.md).

### Messages

Each message has a `role` and `content`.

| Role | Purpose |
|------|---------|
| `system` | Instructions / persona, set once at the top. |
| `user` | End-user input. |
| `assistant` | Prior model replies (and `tool_calls`). |
| `tool` | Result of a tool call (paired with `tool_call_id`). |

`content` is either a string or an array of typed parts (for vision):

```json
{
  "role": "user",
  "content": [
    {"type": "text", "text": "What is in this image?"},
    {"type": "image_url", "image_url": {"url": "https://example.com/cat.jpg"}}
  ]
}
```

## Response body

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
        "content": "Hello! How can I help?",
        "reasoning_content": "...",
        "refusal": null,
        "tool_calls": null
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 8,
    "total_tokens": 18,
    "prompt_tokens_details": {"cached_tokens": 0},
    "completion_tokens_details": {"reasoning_tokens": 0},
    "num_sources_used": 0,
    "cost_in_usd_ticks": 234
  },
  "system_fingerprint": "..."
}
```

| Field | Description |
|-------|-------------|
| `choices[].message.content` | The generated text. |
| `choices[].message.reasoning_content` | Reasoning trace (Grok reasoning models). |
| `choices[].message.refusal` | Non-null if the model refused. |
| `choices[].message.tool_calls` | Tool/function calls the model wants executed. |
| `choices[].finish_reason` | `stop`, `length`, `tool_calls`, `content_filter`. |
| `usage.*` | Token counts, cache details, reasoning tokens, cost. |
| `system_fingerprint` | Backend config fingerprint. |

## `finish_reason` values

| Value | Meaning |
|-------|---------|
| `stop` | Natural completion (or hit a stop sequence). |
| `length` | Truncated by `max_tokens`. |
| `tool_calls` | Model is requesting tool execution. |
| `content_filter` | Content was filtered. |

## Examples

### With a system prompt and sampling controls

```python
from openai import OpenAI
import os

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[
        {"role": "system", "content": "You are a terse assistant. Answer in <=2 sentences."},
        {"role": "user", "content": "Explain what an LLM is."},
    ],
    temperature=0.3,
    max_tokens=120,
)
print(resp.choices[0].message.content)
print("cost ticks:", resp.usage.cost_in_usd_ticks)
```

### Streaming

```python
stream = client.chat.completions.create(
    model="grok-4.3",
    messages=[{"role": "user", "content": "Write a haiku about the sea."}],
    stream=True,
)
for chunk in stream:
    delta = chunk.choices[0].delta.content
    if delta:
        print(delta, end="", flush=True)
```

See [Streaming](10-streaming.md) for the raw SSE format.

## Related

- [Common parameters](14-common-parameters.md)
- [Streaming](10-streaming.md) · [Tool use](08-tool-use-and-function-calling.md) · [Structured outputs](09-structured-outputs.md)
- [Reasoning](12-reasoning.md) · [Vision & multimodal](11-vision-and-multimodal.md)
- [Errors & rate limits](15-errors-and-rate-limits.md)
