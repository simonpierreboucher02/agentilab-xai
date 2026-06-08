# Node + Express Backend

> A production-style Express backend that proxies Grok — keeping your xAI key server-side and exposing simple chat and streaming endpoints to your frontend.

## Why a backend proxy?

- **Keep the key secret.** Never ship `XAI_API_KEY` to the browser.
- **Control & observe.** Add auth, rate limiting, logging, and cost tracking.
- **Shape the API.** Expose only what your app needs.

## Install

```bash
npm install express openai
npm install -D typescript @types/express @types/node
export XAI_API_KEY="xai-...your-key..."
```

## Server (JavaScript, ESM)

```javascript
// server.mjs
import express from "express";
import OpenAI from "openai";

const app = express();
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: "https://api.x.ai/v1",
});

// --- Non-streaming chat ---
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, model = "grok-4.3", temperature } = req.body;
    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: "messages must be an array" });
    }
    const resp = await client.chat.completions.create({ model, messages, temperature });
    res.json({
      content: resp.choices[0].message.content,
      usage: resp.usage,
    });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "upstream error" });
  }
});

// --- Streaming chat (SSE to the browser) ---
app.post("/api/chat/stream", async (req, res) => {
  const { messages, model = "grok-4.3" } = req.body;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const stream = await client.chat.completions.create({ model, messages, stream: true });
    for await (const chunk of stream) {
      const piece = chunk.choices[0]?.delta?.content;
      if (piece) res.write(`data: ${JSON.stringify({ delta: piece })}\n\n`);
    }
    res.write("data: [DONE]\n\n");
  } catch (err) {
    console.error(err);
    res.write(`data: ${JSON.stringify({ error: "upstream error" })}\n\n`);
  } finally {
    res.end();
  }
});

app.listen(3000, () => console.log("Listening on http://localhost:3000"));
```

## Test it

```bash
# non-streaming
curl http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello!"}]}'

# streaming
curl -N http://localhost:3000/api/chat/stream \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Count to five."}]}'
```

## Browser client (consume the stream)

```javascript
const resp = await fetch("/api/chat/stream", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ messages: [{ role: "user", content: "Tell me a joke." }] }),
});

const reader = resp.body.getReader();
const decoder = new TextDecoder();
let buffer = "";

while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  buffer += decoder.decode(value, { stream: true });
  const lines = buffer.split("\n");
  buffer = lines.pop();
  for (const line of lines) {
    if (!line.startsWith("data: ")) continue;
    const data = line.slice(6);
    if (data === "[DONE]") continue;
    const { delta } = JSON.parse(data);
    if (delta) document.getElementById("out").textContent += delta;
  }
}
```

## Production hardening

| Concern | Add |
|---------|-----|
| Auth | Require a session token / API key from your own users before proxying. |
| Rate limiting | `express-rate-limit` per user/IP. |
| Input validation | Validate `messages` shape and length; cap `max_tokens`. |
| Cost tracking | Log `usage.cost_in_usd_ticks` per request and per user. |
| Retries | Wrap upstream calls with exponential backoff for 429/5xx. |
| Timeouts | Set request timeouts and handle client disconnects. |
| CORS | Restrict to your frontend origin. |

See [Cost control](../05-production-patterns/01-cost-control.md), [Rate limits & retries](../05-production-patterns/02-rate-limits-and-retries.md), and [Security & keys](../05-production-patterns/04-security-and-keys.md).

## Related

- [Streaming](../02-api-reference/10-streaming.md)
- [TypeScript examples](04-typescript-examples.md)
- [Streaming agents](../04-agent-integrations/03-streaming-agents.md)
