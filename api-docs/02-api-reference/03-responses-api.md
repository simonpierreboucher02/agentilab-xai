# Responses API

> `POST /v1/responses` — xAI's OpenAI-compatible Responses API, which returns reasoning summaries and output as a structured `output[]` array.

## Endpoint

```
POST https://api.x.ai/v1/responses
```

The Responses API is an alternative to Chat Completions with a different request/response shape designed around reasoning models. Use it if you're standardizing on OpenAI's Responses interface; otherwise [Chat Completions](01-chat-completions.md) is simpler.

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | e.g. `grok-4.3`. |
| `input` | string or array | ✅ | The prompt — a plain string or structured input items. |
| `max_output_tokens` | int | — | Cap on output (incl. reasoning) tokens. |
| `reasoning` | object | — | e.g. `{"effort": "high"}`. |
| `temperature`, `top_p` | number | — | Sampling controls. |
| `stream` | bool | — | Stream incremental events. |
| `tools`, `tool_choice` | array/obj | — | Tools (function + Agent Tools). |

## Minimal request

```bash
curl https://api.x.ai/v1/responses \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "input": "Explain why the sky is blue in one paragraph.",
    "max_output_tokens": 400
  }'
```

## Response body

```json
{
  "id": "...",
  "object": "response",
  "model": "grok-4.3",
  "output": [
    {
      "type": "reasoning",
      "summary": [
        {"type": "summary_text", "text": "Considered Rayleigh scattering..."}
      ]
    },
    {
      "type": "message",
      "role": "assistant",
      "content": [
        {"type": "output_text", "text": "The sky is blue because..."}
      ]
    }
  ],
  "reasoning": {"effort": "high", "summary": "..."},
  "usage": {
    "input_tokens": 18,
    "output_tokens": 220,
    "total_tokens": 238
  }
}
```

| Field | Meaning |
|-------|---------|
| `output[]` | Ordered items. `type: "reasoning"` carries a `summary`; `type: "message"` carries the answer. |
| `output[].content[].text` | For `output_text` items, the answer text. |
| `reasoning` | Reasoning configuration and summary echoed back. |
| `usage` | Token counts. |

## Extracting the answer

The final text is in the `message` item's `output_text` content:

```python
import os, requests

r = requests.post(
    "https://api.x.ai/v1/responses",
    headers={"Authorization": f"Bearer {os.environ['XAI_API_KEY']}"},
    json={
        "model": "grok-4.3",
        "input": "Explain why the sky is blue in one paragraph.",
        "max_output_tokens": 400,
        "reasoning": {"effort": "high"},
    },
).json()

def output_text(resp):
    for item in resp.get("output", []):
        if item.get("type") == "message":
            for part in item.get("content", []):
                if part.get("type") == "output_text":
                    return part["text"]
    return None

print(output_text(r))
```

## With the OpenAI SDK

The OpenAI SDK's `responses` interface works against the xAI base URL:

```python
from openai import OpenAI
import os

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

resp = client.responses.create(
    model="grok-4.3",
    input="Explain why the sky is blue in one paragraph.",
    max_output_tokens=400,
)
print(resp.output_text)  # SDK convenience accessor
```

## Responses vs Chat Completions

| | Responses | Chat Completions |
|---|-----------|------------------|
| Input field | `input` | `messages` |
| Output | `output[]` (reasoning + message) | `choices[].message` |
| Reasoning config | `reasoning.effort` | `reasoning_effort` |
| Best for | Responses-standardized apps | Most apps; widest compatibility |

> **Note:** For most use cases, prefer [Chat Completions](01-chat-completions.md) — it's the most broadly compatible surface and is documented in depth throughout this reference.

## Related

- [Chat completions](01-chat-completions.md)
- [Reasoning](12-reasoning.md)
- [Streaming](10-streaming.md)
