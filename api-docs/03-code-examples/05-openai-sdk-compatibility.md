# OpenAI SDK Compatibility

> The xAI Chat Completions API is a drop-in replacement for OpenAI. Use the official OpenAI SDK by changing only the `base_url` and model name.

## The two changes

1. **Base URL:** `https://api.x.ai/v1`
2. **Model:** a Grok model, e.g. `grok-4.3`

Everything else — messages, streaming, tools, structured outputs, vision — uses the same code.

## Python

```python
from openai import OpenAI
import os

client = OpenAI(
    api_key=os.environ["XAI_API_KEY"],
    base_url="https://api.x.ai/v1",
)

resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[{"role": "user", "content": "Hello!"}],
)
print(resp.choices[0].message.content)
```

## TypeScript / JavaScript

```typescript
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: "https://api.x.ai/v1",
});

const resp = await client.chat.completions.create({
  model: "grok-4.3",
  messages: [{ role: "user", content: "Hello!" }],
});
console.log(resp.choices[0].message.content);
```

## Migrating an existing OpenAI app

```python
# Before
# client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])
# model = "gpt-4o"

# After
client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")
model = "grok-4.3"
```

A common pattern is to make the provider configurable:

```python
import os
from openai import OpenAI

PROVIDERS = {
    "openai": {"key": "OPENAI_API_KEY", "base": None, "model": "gpt-4o"},
    "xai":    {"key": "XAI_API_KEY",    "base": "https://api.x.ai/v1", "model": "grok-4.3"},
}

cfg = PROVIDERS[os.environ.get("LLM_PROVIDER", "xai")]
client = OpenAI(api_key=os.environ[cfg["key"]], base_url=cfg["base"])
resp = client.chat.completions.create(model=cfg["model"], messages=[{"role": "user", "content": "Hi"}])
```

## What works unchanged

| Feature | Works via OpenAI SDK |
|---------|----------------------|
| `client.chat.completions.create` | ✅ |
| Streaming (`stream=True`) | ✅ |
| `tools` / `tool_choice` / `tool_calls` | ✅ |
| `response_format` (json_schema/json_object) | ✅ |
| Vision (`image_url` parts) | ✅ |
| `client.models.list()` | ✅ |
| `client.images.generate(...)` | ✅ (Grok Imagine) |
| `client.responses.create(...)` | ✅ ([Responses API](../02-api-reference/03-responses-api.md)) |

## xAI-specific extras

These appear on responses even through the OpenAI SDK (access via the raw object / `model_dump()`):

| Field | Where |
|-------|-------|
| `reasoning_content` | `choices[0].message.reasoning_content` |
| `reasoning_tokens` | `usage.completion_tokens_details.reasoning_tokens` |
| `cached_tokens` | `usage.prompt_tokens_details.cached_tokens` |
| `cost_in_usd_ticks` | `usage.cost_in_usd_ticks` |
| `num_sources_used` | `usage.num_sources_used` |

```python
resp = client.chat.completions.create(model="grok-4.3", reasoning_effort="high",
                                      messages=[{"role": "user", "content": "Why is the sky blue?"}])
print(resp.usage.cost_in_usd_ticks)
print(getattr(resp.choices[0].message, "reasoning_content", None))
```

> **Note:** `reasoning_effort` is passed straight through and accepted by xAI. If your SDK version rejects unknown kwargs, use `extra_body={"reasoning_effort": "high"}`.

## Gotchas

- **Base URL must include `/v1`** for the OpenAI SDK (unlike the Anthropic SDK).
- **Model names differ** — there is no `gpt-*` on xAI; use `grok-*`.
- **Verify model availability** via `client.models.list()`.

## Related

- [Anthropic SDK compatibility](06-anthropic-sdk-compatibility.md)
- [Comparison](../00-overview/05-comparison.md)
- [Python examples](02-python-examples.md)
