# Common Parameters

> A reference for the request parameters shared across xAI Chat Completions calls — what each does, valid ranges, and when to use it.

## Required

| Parameter | Type | Description |
|-----------|------|-------------|
| `model` | string | Model name, e.g. `grok-4.3`. Verify via `GET /v1/models`. |
| `messages` | array | Conversation turns (`system`/`user`/`assistant`/`tool`). |

## Sampling & length

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `temperature` | number | ~1.0 | Randomness. `0` ≈ deterministic; higher ≈ more creative. Range ~`0`–`2`. |
| `top_p` | number | 1.0 | Nucleus sampling. Lower restricts to high-probability tokens. Prefer tuning either `temperature` **or** `top_p`. |
| `max_tokens` | int | model max | Cap on output tokens (includes reasoning tokens). |
| `stop` | string/array | — | Up to several stop sequences; generation halts before them. |
| `n` | int | 1 | Number of independent choices to return. |
| `seed` | int | — | Best-effort reproducibility for the same inputs. |
| `presence_penalty` | number | 0 | `-2`..`2`. Positive encourages new topics. |
| `frequency_penalty` | number | 0 | `-2`..`2`. Positive reduces repetition. |
| `logprobs` | bool | false | Return token log-probabilities. |
| `top_logprobs` | int | — | With `logprobs`, number of alternatives per token. |

## Reasoning

| Parameter | Type | Description |
|-----------|------|-------------|
| `reasoning_effort` | string | `low` or `high` (reasoning models). Controls reasoning depth/cost. See [Reasoning](12-reasoning.md). |

## Structured output

| Parameter | Type | Description |
|-----------|------|-------------|
| `response_format` | object | `{"type":"json_object"}` or `{"type":"json_schema", "json_schema":{...}}`. See [Structured outputs](09-structured-outputs.md). |

## Tools

| Parameter | Type | Description |
|-----------|------|-------------|
| `tools` | array | Function tools (`type:"function"`) and/or Agent Tools (`web_search`, `x_search`, `code_interpreter`). |
| `tool_choice` | string/object | `auto` (default), `none`, `required`, or a specific function. |
| `parallel_tool_calls` | bool | Allow multiple tool calls in one turn (where supported). |

## Streaming

| Parameter | Type | Description |
|-----------|------|-------------|
| `stream` | bool | Stream SSE chunks. See [Streaming](10-streaming.md). |
| `stream_options` | object | e.g. `{"include_usage": true}` to get `usage` in the final chunk. |

## Metadata

| Parameter | Type | Description |
|-----------|------|-------------|
| `user` | string | Stable end-user identifier for abuse monitoring / analytics. |

## Responses API differences

The [Responses API](03-responses-api.md) uses different names:

| Chat Completions | Responses API |
|------------------|---------------|
| `messages` | `input` |
| `max_tokens` | `max_output_tokens` |
| `reasoning_effort` | `reasoning.effort` |

## Anthropic Messages differences

The [Messages API](04-messages-anthropic-compat.md) uses Anthropic conventions:

| Chat Completions | Messages API |
|------------------|--------------|
| `messages` (incl. system) | `messages` + top-level `system` |
| `max_tokens` (optional) | `max_tokens` (**required**) |
| `stop` | `stop_sequences` |
| `top_p` | `top_p`; also `top_k` |

## Quick guidance

- **Deterministic extraction:** `temperature: 0`, `response_format` JSON Schema.
- **Creative writing:** `temperature: 0.8`–`1.2`.
- **Bound cost/latency:** always set `max_tokens`.
- **Reasoning tasks:** `reasoning_effort: "high"` (watch cost).
- **Tune one of** `temperature` or `top_p`, not both.

## Related

- [Chat completions](01-chat-completions.md)
- [Reasoning](12-reasoning.md) · [Structured outputs](09-structured-outputs.md) · [Streaming](10-streaming.md)
