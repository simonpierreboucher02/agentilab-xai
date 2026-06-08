# Streaming

> Set `"stream": true` to receive Server-Sent Events (SSE) — incremental `delta` chunks just like OpenAI — for responsive UIs and lower time-to-first-token.

## Enabling streaming

Add `"stream": true` to a Chat Completions request. The response is an SSE stream of `data:` lines.

```bash
curl -N https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [{"role": "user", "content": "Count from 1 to 5."}],
    "stream": true
  }'
```

(`-N` disables curl buffering so you see chunks as they arrive.)

## SSE wire format

Each event is a `data:` line containing a JSON chunk. The stream ends with `data: [DONE]`.

```
data: {"id":"...","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"role":"assistant"},"finish_reason":null}]}

data: {"id":"...","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"content":"1"},"finish_reason":null}]}

data: {"id":"...","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"content":", 2"},"finish_reason":null}]}

data: {"id":"...","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}

data: [DONE]
```

- The text lives in `choices[0].delta.content` — concatenate across chunks.
- Reasoning models may stream `choices[0].delta.reasoning_content` before the answer content.
- The final non-`[DONE]` chunk carries `finish_reason`.
- Tool calls stream incrementally in `delta.tool_calls` (argument strings arrive in pieces).

## Python — OpenAI SDK

```python
from openai import OpenAI
import os

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

stream = client.chat.completions.create(
    model="grok-4.3",
    messages=[{"role": "user", "content": "Write a two-line poem about rain."}],
    stream=True,
)
for chunk in stream:
    piece = chunk.choices[0].delta.content
    if piece:
        print(piece, end="", flush=True)
print()
```

## Python — requests (raw SSE)

```python
import os, json, requests

with requests.post(
    "https://api.x.ai/v1/chat/completions",
    headers={"Authorization": f"Bearer {os.environ['XAI_API_KEY']}"},
    json={
        "model": "grok-4.3",
        "messages": [{"role": "user", "content": "Say hi token by token."}],
        "stream": True,
    },
    stream=True,
) as r:
    for line in r.iter_lines():
        if not line:
            continue
        text = line.decode("utf-8")
        if text.startswith("data: "):
            payload = text[len("data: "):]
            if payload == "[DONE]":
                break
            delta = json.loads(payload)["choices"][0]["delta"]
            if "content" in delta and delta["content"]:
                print(delta["content"], end="", flush=True)
```

## JavaScript — fetch + ReadableStream

```javascript
const resp = await fetch("https://api.x.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.XAI_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "grok-4.3",
    messages: [{ role: "user", content: "Stream a short greeting." }],
    stream: true,
  }),
});

const reader = resp.body.getReader();
const decoder = new TextDecoder();
let buffer = "";

while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  buffer += decoder.decode(value, { stream: true });
  const lines = buffer.split("\n");
  buffer = lines.pop(); // keep partial line
  for (const line of lines) {
    if (!line.startsWith("data: ")) continue;
    const data = line.slice(6);
    if (data === "[DONE]") continue;
    const delta = JSON.parse(data).choices[0].delta;
    if (delta.content) process.stdout.write(delta.content);
  }
}
```

## TypeScript — OpenAI SDK

```typescript
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: "https://api.x.ai/v1",
});

const stream = await client.chat.completions.create({
  model: "grok-4.3",
  messages: [{ role: "user", content: "Stream three facts about owls." }],
  stream: true,
});

for await (const chunk of stream) {
  const piece = chunk.choices[0]?.delta?.content;
  if (piece) process.stdout.write(piece);
}
```

## Usage stats while streaming

To get token/cost usage at the end of a stream, request it explicitly:

```json
"stream": true,
"stream_options": {"include_usage": true}
```

A final chunk then carries the `usage` object (with `cost_in_usd_ticks`).

## Best practices

- **Flush incrementally** to the client (SSE/WebSocket) for perceived speed.
- **Buffer partial lines** — TCP packets can split an SSE line.
- **Handle `[DONE]`** to close cleanly.
- **Accumulate tool-call arguments** across `delta.tool_calls` before parsing JSON.
- **Set timeouts** and handle mid-stream disconnects with retry. See [Reliability & fallback](../05-production-patterns/03-reliability-and-fallback.md).

## Related

- [Chat completions](01-chat-completions.md)
- [Streaming agents](../04-agent-integrations/03-streaming-agents.md)
- [Node + Express backend](../03-code-examples/07-node-express-backend.md)
