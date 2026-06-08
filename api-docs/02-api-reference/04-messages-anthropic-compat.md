# Messages API (Anthropic Compatibility)

> `POST /v1/messages` — an Anthropic-compatible endpoint so you can run Grok with the Anthropic SDK by changing only the base URL and model name.

## Endpoint

```
POST https://api.x.ai/v1/messages
```

When using the **Anthropic SDK**, set the base URL to `https://api.x.ai` (the SDK appends `/v1/messages`).

> **Note:** This surface exists for teams with an existing Anthropic codebase. For new projects, the OpenAI-compatible [Chat Completions](01-chat-completions.md) API is the recommended path.

## Authentication note

xAI accepts the standard `Authorization: Bearer $XAI_API_KEY` header. The Anthropic SDK normally uses `x-api-key`; when pointed at xAI it authenticates with your xAI key. Pass your xAI key as the SDK's `api_key`.

## Request body (Anthropic shape)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | e.g. `grok-4.3`. |
| `max_tokens` | int | ✅ | Max output tokens (required in Messages API). |
| `messages` | array | ✅ | `{role, content}` turns; `role` is `user` or `assistant`. |
| `system` | string | — | Top-level system prompt (separate from `messages`). |
| `temperature`, `top_p`, `top_k` | number | — | Sampling. |
| `stream` | bool | — | Stream events. |
| `tools`, `tool_choice` | array/obj | — | Tool use (Anthropic tool format). |

## cURL

```bash
curl https://api.x.ai/v1/messages \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "max_tokens": 256,
    "system": "You are concise.",
    "messages": [
      {"role": "user", "content": "Name three primary colors."}
    ]
  }'
```

## Response body (Anthropic shape)

```json
{
  "id": "...",
  "type": "message",
  "role": "assistant",
  "model": "grok-4.3",
  "content": [
    {"type": "text", "text": "Red, blue, and yellow."}
  ],
  "stop_reason": "end_turn",
  "usage": {"input_tokens": 18, "output_tokens": 7}
}
```

| Field | Meaning |
|-------|---------|
| `content[]` | Array of content blocks (`text`, `tool_use`, …). |
| `stop_reason` | `end_turn`, `max_tokens`, `tool_use`, `stop_sequence`. |
| `usage.input_tokens` / `output_tokens` | Token counts. |

## Anthropic Python SDK

```python
from anthropic import Anthropic
import os

client = Anthropic(
    api_key=os.environ["XAI_API_KEY"],
    base_url="https://api.x.ai",   # NOTE: no /v1 — SDK appends it
)

msg = client.messages.create(
    model="grok-4.3",
    max_tokens=256,
    system="You are concise.",
    messages=[{"role": "user", "content": "Name three primary colors."}],
)
print(msg.content[0].text)
```

## Anthropic TypeScript SDK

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

console.log(msg.content[0].type === "text" ? msg.content[0].text : "");
```

## Differences vs Anthropic native

- The `model` must be a Grok model name (e.g. `grok-4.3`).
- `system` is a top-level string (Anthropic style), not a `messages` entry.
- Some advanced Anthropic-specific features (e.g. native prompt-caching control headers, certain beta tools) may behave differently or be unavailable; rely on xAI-native equivalents where needed.
- Grok-specific outputs like `reasoning_content` are not part of the Anthropic shape — use [Chat Completions](01-chat-completions.md) if you need them.

## Related

- [Anthropic SDK compatibility examples](../03-code-examples/06-anthropic-sdk-compatibility.md)
- [Chat completions](01-chat-completions.md)
- [Tool use & function calling](08-tool-use-and-function-calling.md)
