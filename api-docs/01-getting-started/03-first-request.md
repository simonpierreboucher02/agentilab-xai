# Your First Request

> Send a chat completion to Grok in cURL, Python, JavaScript, and TypeScript — then read the response.

## Prerequisites

- An xAI API key in `XAI_API_KEY` ([create one](01-create-account-and-api-key.md)).
- Base URL: `https://api.x.ai/v1`.
- Model: `grok-4.3`.

## cURL

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [
      {"role": "system", "content": "You are a helpful, concise assistant."},
      {"role": "user", "content": "Give me one fun fact about Mars."}
    ]
  }'
```

## Python — requests

```python
import os, requests

resp = requests.post(
    "https://api.x.ai/v1/chat/completions",
    headers={"Authorization": f"Bearer {os.environ['XAI_API_KEY']}"},
    json={
        "model": "grok-4.3",
        "messages": [
            {"role": "system", "content": "You are a helpful, concise assistant."},
            {"role": "user", "content": "Give me one fun fact about Mars."},
        ],
    },
)
resp.raise_for_status()
data = resp.json()
print(data["choices"][0]["message"]["content"])
```

## Python — OpenAI SDK

```python
from openai import OpenAI
import os

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[
        {"role": "system", "content": "You are a helpful, concise assistant."},
        {"role": "user", "content": "Give me one fun fact about Mars."},
    ],
)
print(resp.choices[0].message.content)
```

## JavaScript — fetch

```javascript
const resp = await fetch("https://api.x.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.XAI_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "grok-4.3",
    messages: [
      { role: "system", content: "You are a helpful, concise assistant." },
      { role: "user", content: "Give me one fun fact about Mars." },
    ],
  }),
});

const data = await resp.json();
console.log(data.choices[0].message.content);
```

## TypeScript — OpenAI SDK

```typescript
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: "https://api.x.ai/v1",
});

const resp = await client.chat.completions.create({
  model: "grok-4.3",
  messages: [
    { role: "system", content: "You are a helpful, concise assistant." },
    { role: "user", content: "Give me one fun fact about Mars." },
  ],
});

console.log(resp.choices[0].message.content);
```

## Reading the response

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
        "content": "Mars has the tallest volcano in the solar system, Olympus Mons.",
        "reasoning_content": "...",
        "refusal": null
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 28,
    "completion_tokens": 16,
    "total_tokens": 44,
    "prompt_tokens_details": {"cached_tokens": 0},
    "completion_tokens_details": {"reasoning_tokens": 0},
    "num_sources_used": 0,
    "cost_in_usd_ticks": 1234
  },
  "system_fingerprint": "..."
}
```

- **`choices[0].message.content`** — the answer text.
- **`choices[0].message.reasoning_content`** — reasoning trace (Grok reasoning models).
- **`finish_reason`** — `stop` (done), `length` (hit `max_tokens`), `tool_calls` (model wants a tool).
- **`usage.cost_in_usd_ticks`** — what this request cost. Log it.

## A multi-turn conversation

The API is stateless — resend the whole history each turn:

```python
messages = [{"role": "system", "content": "You are concise."}]

def ask(user_text):
    messages.append({"role": "user", "content": user_text})
    r = client.chat.completions.create(model="grok-4.3", messages=messages)
    reply = r.choices[0].message.content
    messages.append({"role": "assistant", "content": reply})
    return reply

print(ask("What's the capital of Japan?"))
print(ask("What's its population?"))   # remembers context via the messages array
```

## Next steps

- [Common parameters](../02-api-reference/14-common-parameters.md)
- [Streaming](../02-api-reference/10-streaming.md)
- [Chat completions reference](../02-api-reference/01-chat-completions.md)
