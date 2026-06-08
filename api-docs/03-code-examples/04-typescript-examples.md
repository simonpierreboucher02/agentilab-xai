# TypeScript Examples

> Typed xAI recipes using the official `openai` SDK and `fetch`. Includes typed response interfaces.

## Setup

```bash
npm install openai
npm install -D typescript @types/node
```

```typescript
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: "https://api.x.ai/v1",
});
```

## Basic chat

```typescript
const resp = await client.chat.completions.create({
  model: "grok-4.3",
  messages: [{ role: "user", content: "Explain generics in one sentence." }],
});
console.log(resp.choices[0].message.content);
```

## Typed helper

```typescript
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

async function grok(
  messages: ChatCompletionMessageParam[],
  options: Partial<Parameters<typeof client.chat.completions.create>[0]> = {},
): Promise<string> {
  const resp = await client.chat.completions.create({
    model: "grok-4.3",
    messages,
    ...options,
  });
  return resp.choices[0].message.content ?? "";
}

console.log(await grok([{ role: "user", content: "Hi!" }], { temperature: 0.3 }));
```

## Streaming

```typescript
const stream = await client.chat.completions.create({
  model: "grok-4.3",
  messages: [{ role: "user", content: "Stream three fun facts." }],
  stream: true,
});

for await (const chunk of stream) {
  const piece = chunk.choices[0]?.delta?.content;
  if (piece) process.stdout.write(piece);
}
console.log();
```

## Structured output with type safety

```typescript
interface Person {
  name: string;
  age: number;
  email: string;
}

const resp = await client.chat.completions.create({
  model: "grok-4.3",
  temperature: 0,
  messages: [{ role: "user", content: "Extract: Carol, 35, carol@example.com" }],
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
});

const person: Person = JSON.parse(resp.choices[0].message.content ?? "{}");
console.log(person.name, person.age, person.email);
```

## Function calling (typed loop)

```typescript
import type { ChatCompletionTool, ChatCompletionMessageParam } from "openai/resources/chat/completions";

const tools: ChatCompletionTool[] = [{
  type: "function",
  function: {
    name: "multiply",
    description: "Multiply two numbers.",
    parameters: {
      type: "object",
      properties: { a: { type: "number" }, b: { type: "number" } },
      required: ["a", "b"],
    },
  },
}];

function multiply(a: number, b: number): number {
  return a * b;
}

const messages: ChatCompletionMessageParam[] = [
  { role: "user", content: "What is 6 times 7?" },
];

const first = await client.chat.completions.create({ model: "grok-4.3", messages, tools });
const msg = first.choices[0].message;

if (msg.tool_calls?.length) {
  messages.push(msg);
  for (const call of msg.tool_calls) {
    const { a, b } = JSON.parse(call.function.arguments) as { a: number; b: number };
    messages.push({
      role: "tool",
      tool_call_id: call.id,
      content: String(multiply(a, b)),
    });
  }
  const final = await client.chat.completions.create({ model: "grok-4.3", messages, tools });
  console.log(final.choices[0].message.content);
}
```

## Vision

```typescript
const resp = await client.chat.completions.create({
  model: "grok-4.3",
  messages: [{
    role: "user",
    content: [
      { type: "text", text: "What's in this image?" },
      { type: "image_url", image_url: { url: "https://example.com/cat.jpg" } },
    ],
  }],
});
console.log(resp.choices[0].message.content);
```

## Raw fetch with typed response

```typescript
interface ChatResponse {
  choices: { message: { content: string | null } }[];
  usage: { total_tokens: number; cost_in_usd_ticks: number };
}

async function rawChat(prompt: string): Promise<ChatResponse> {
  const r = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.XAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: "grok-4.3", messages: [{ role: "user", content: prompt }] }),
  });
  if (!r.ok) throw new Error(`xAI ${r.status}: ${await r.text()}`);
  return r.json() as Promise<ChatResponse>;
}

const data = await rawChat("Hello!");
console.log(data.choices[0].message.content, "cost:", data.usage.cost_in_usd_ticks);
```

## Related

- [JavaScript examples](03-javascript-examples.md)
- [Node + Express backend](07-node-express-backend.md)
- [Streaming](../02-api-reference/10-streaming.md)
