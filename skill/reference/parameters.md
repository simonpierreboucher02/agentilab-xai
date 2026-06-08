# Reference — Chat Parameters

Parameters for `xai_chat`, including `reasoning_effort`, vision content parts, tool calling, and structured output.

---

## Core parameters

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | No | Model id. Default `grok-4.3`. |
| `messages` | array | One of `messages`/`prompt` | OpenAI chat messages: `{ "role": "system"|"user"|"assistant", "content": ... }` |
| `prompt` | string | One of `messages`/`prompt` | Convenience: a single user message (combined with `system` if given) |
| `system` | string | No | System instruction (prepended as a `system` message) |
| `max_tokens` | number | No (set it!) | Output cap — bounds cost. Always set. |
| `temperature` | number | No | Sampling 0–2; lower = more deterministic |
| `top_p` | number | No | Nucleus sampling (0–1) |
| `stream` | boolean | No | Ignored in MCP (always non-streaming) |

> Provide **either** `messages` **or** `prompt`. `prompt` is the quick path; `messages` gives full control.

---

## `reasoning_effort`

A hint to reasoning-capable models for how much internal reasoning to spend (e.g. `low` / `high`).

```json
{
  "model": "grok-4.3",
  "prompt": "Prove there are infinitely many primes.",
  "reasoning_effort": "high",
  "max_tokens": 500
}
```

- Use **`high`** for genuinely hard, multi-step problems.
- **Omit it** (default) for trivial/moderate tasks — higher effort multiplies token usage and cost.

---

## Vision — image content parts

For image input, make a message's `content` an **array** of parts:

```json
{
  "messages": [
    { "role": "user", "content": [
      { "type": "text", "text": "What's in this image?" },
      { "type": "image_url", "image_url": { "url": "https://example.com/photo.jpg" } }
    ] }
  ],
  "max_tokens": 200
}
```

Image inputs consume **prompt tokens**; keep `max_tokens` tight on the output. Confirm the model's `input_modalities` include images first.

---

## Tool calling

Pass OpenAI-style `tools` and a `tool_choice` policy:

```json
{
  "model": "grok-4.3",
  "messages": [ { "role": "user", "content": "What's the weather in Paris?" } ],
  "tools": [
    {
      "type": "function",
      "function": {
        "name": "get_weather",
        "description": "Get current weather for a city",
        "parameters": {
          "type": "object",
          "properties": { "city": { "type": "string" } },
          "required": ["city"]
        }
      }
    }
  ],
  "tool_choice": "auto",
  "max_tokens": 200
}
```

The model may return a `tool_calls` array in the assistant message; execute the tool and send the result back as a follow-up `tool` message.

---

## Structured output

Force JSON with `response_format`:

```json
{
  "prompt": "Extract name and age from: 'Ada is 36.'",
  "response_format": { "type": "json_object" },
  "max_tokens": 60
}
```

When supported, a JSON schema can constrain the output shape further.

---

## Recommended defaults

| Param | Default to |
|-------|-----------|
| `model` | `grok-4.3` |
| `max_tokens` | Always set; size to the task |
| `temperature` | `0.2`–`0.4` for factual, higher for creative |
| `reasoning_effort` | Omit unless the task is hard/multi-step |

See [models.md](models.md) and [best-practices.md](best-practices.md).

> Verification needed: confirm parameter names and `reasoning_effort` values with <https://docs.x.ai>.
