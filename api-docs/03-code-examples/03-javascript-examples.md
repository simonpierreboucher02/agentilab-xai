# JavaScript Examples

> Runnable JavaScript (Node.js, ESM) recipes using the built-in `fetch`. All read the key from `process.env.XAI_API_KEY`.

## Setup

```bash
export XAI_API_KEY="xai-...your-key..."
```

Node 18+ has global `fetch`. Use `"type": "module"` in `package.json` (or `.mjs` files) for the `import`/top-level `await` examples below.

## Basic chat

```javascript
const resp = await fetch("https://api.x.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.XAI_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "grok-4.3",
    messages: [{ role: "user", content: "Explain closures in one sentence." }],
  }),
});

const data = await resp.json();
console.log(data.choices[0].message.content);
```

## A reusable helper

```javascript
async function grok(messages, options = {}) {
  const resp = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.XAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: "grok-4.3", messages, ...options }),
  });
  if (!resp.ok) throw new Error(`xAI ${resp.status}: ${await resp.text()}`);
  return resp.json();
}

const out = await grok([{ role: "user", content: "Hi!" }], { temperature: 0.5 });
console.log(out.choices[0].message.content);
```

## Multi-turn

```javascript
const messages = [{ role: "system", content: "You are concise." }];

async function ask(text) {
  messages.push({ role: "user", content: text });
  const data = await grok(messages);
  const reply = data.choices[0].message.content;
  messages.push({ role: "assistant", content: reply });
  return reply;
}

console.log(await ask("Capital of Spain?"));
console.log(await ask("Its population?"));
```

## Streaming

```javascript
const resp = await fetch("https://api.x.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.XAI_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "grok-4.3",
    messages: [{ role: "user", content: "Stream a haiku." }],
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
  buffer = lines.pop();
  for (const line of lines) {
    if (!line.startsWith("data: ")) continue;
    const payload = line.slice(6);
    if (payload === "[DONE]") continue;
    const delta = JSON.parse(payload).choices[0].delta;
    if (delta.content) process.stdout.write(delta.content);
  }
}
console.log();
```

## Vision

```javascript
const data = await grok([{
  role: "user",
  content: [
    { type: "text", text: "Describe this image." },
    { type: "image_url", image_url: { url: "https://example.com/photo.jpg" } },
  ],
}]);
console.log(data.choices[0].message.content);
```

## Structured output

```javascript
const data = await grok(
  [{ role: "user", content: "Extract: Bob, 40, bob@x.com" }],
  {
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "person",
        strict: true,
        schema: {
          type: "object",
          properties: {
            name: { type: "string" },
            age: { type: "integer" },
            email: { type: "string" },
          },
          required: ["name", "age", "email"],
          additionalProperties: false,
        },
      },
    },
  },
);
console.log(JSON.parse(data.choices[0].message.content));
```

## Function calling (request phase)

```javascript
const data = await grok(
  [{ role: "user", content: "Weather in Berlin?" }],
  {
    tools: [{
      type: "function",
      function: {
        name: "get_weather",
        description: "Get current weather for a city.",
        parameters: {
          type: "object",
          properties: { city: { type: "string" } },
          required: ["city"],
        },
      },
    }],
  },
);
console.log(data.choices[0].message.tool_calls);
```

## Image generation

```javascript
const r = await fetch("https://api.x.ai/v1/images/generations", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.XAI_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ model: "grok-imagine-image", prompt: "A red bicycle in Paris", n: 1 }),
});
console.log((await r.json()).data[0].url);
```

## Using the OpenAI SDK

```bash
npm install openai
```

```javascript
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: "https://api.x.ai/v1",
});

const resp = await client.chat.completions.create({
  model: "grok-4.3",
  messages: [{ role: "user", content: "Hello from the SDK!" }],
});
console.log(resp.choices[0].message.content);
```

## Related

- [TypeScript examples](04-typescript-examples.md)
- [Node + Express backend](07-node-express-backend.md)
- [OpenAI SDK compatibility](05-openai-sdk-compatibility.md)
