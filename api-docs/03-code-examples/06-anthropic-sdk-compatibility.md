# Anthropic SDK Compatibility

> Run Grok with the Anthropic SDK by pointing it at `https://api.x.ai` and using a Grok model. The `/v1/messages` endpoint speaks the Anthropic Messages dialect.

## The two changes

1. **Base URL:** `https://api.x.ai` (no `/v1` — the SDK appends `/v1/messages`)
2. **Model:** a Grok model, e.g. `grok-4.3`

> **Note:** Pass your **xAI** key (`xai-...`) as the SDK's `api_key`. The Anthropic SDK will authenticate against xAI with it.

## Python

```python
from anthropic import Anthropic
import os

client = Anthropic(
    api_key=os.environ["XAI_API_KEY"],
    base_url="https://api.x.ai",
)

msg = client.messages.create(
    model="grok-4.3",
    max_tokens=256,
    system="You are concise.",
    messages=[{"role": "user", "content": "Name three primary colors."}],
)
print(msg.content[0].text)
```

## TypeScript

```typescript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.XAI_API_KEY,
  baseURL: "https://api.x.ai",
});

const msg = await client.messages.create({
  model: "grok-4.3",
  max_tokens: 256,
  system: "You are concise.",
  messages: [{ role: "user", content: "Name three primary colors." }],
});

if (msg.content[0].type === "text") {
  console.log(msg.content[0].text);
}
```

## Streaming

```python
with client.messages.stream(
    model="grok-4.3",
    max_tokens=256,
    messages=[{"role": "user", "content": "Stream a short greeting."}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
print()
```

## Tool use (Anthropic format)

```python
msg = client.messages.create(
    model="grok-4.3",
    max_tokens=512,
    tools=[{
        "name": "get_weather",
        "description": "Get current weather for a city.",
        "input_schema": {
            "type": "object",
            "properties": {"city": {"type": "string"}},
            "required": ["city"],
        },
    }],
    messages=[{"role": "user", "content": "Weather in Rome?"}],
)
for block in msg.content:
    if block.type == "tool_use":
        print("tool:", block.name, "input:", block.input)
```

## Migrating an existing Anthropic app

```python
# Before
# client = Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
# model = "claude-..."

# After
client = Anthropic(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai")
model = "grok-4.3"
```

## Differences vs Anthropic native

| Aspect | Note |
|--------|------|
| `model` | Must be a Grok name (`grok-4.3`), not `claude-*`. |
| `max_tokens` | Required (Anthropic convention). |
| `system` | Top-level string, not a message. |
| `reasoning_content` | Not exposed in the Anthropic shape — use the [Chat Completions](../02-api-reference/01-chat-completions.md) API for Grok reasoning traces. |
| Advanced beta features | Some Anthropic-only betas (e.g. native cache-control headers) may differ; rely on xAI-native behavior. |

## When to use this

- You have an **existing Anthropic codebase** and want to try Grok with minimal change.
- Otherwise prefer the OpenAI-compatible [Chat Completions](../02-api-reference/01-chat-completions.md), which exposes Grok-native fields like `reasoning_content` and `cost_in_usd_ticks`.

## Related

- [Messages API reference](../02-api-reference/04-messages-anthropic-compat.md)
- [OpenAI SDK compatibility](05-openai-sdk-compatibility.md)
- [Comparison](../00-overview/05-comparison.md)
