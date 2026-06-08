# Recipe: Simple Chat

> A complete, minimal chatbot with conversation memory and streaming, in Python and JavaScript.

## Goal

Build a CLI chatbot that remembers the conversation and streams Grok's replies.

## Python (OpenAI SDK)

```python
import os
from openai import OpenAI

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

messages = [{"role": "system", "content": "You are a friendly, concise assistant."}]

print("Chat with Grok (Ctrl-C to quit)\n")
while True:
    try:
        user = input("you> ").strip()
    except (EOFError, KeyboardInterrupt):
        break
    if not user:
        continue

    messages.append({"role": "user", "content": user})

    print("grok> ", end="", flush=True)
    reply = ""
    stream = client.chat.completions.create(
        model="grok-4.3", messages=messages, stream=True,
    )
    for chunk in stream:
        piece = chunk.choices[0].delta.content
        if piece:
            reply += piece
            print(piece, end="", flush=True)
    print("\n")

    messages.append({"role": "assistant", "content": reply})
```

## JavaScript (Node, fetch)

```javascript
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const rl = readline.createInterface({ input, output });
const messages = [{ role: "system", content: "You are a friendly, concise assistant." }];

console.log("Chat with Grok (Ctrl-C to quit)\n");

while (true) {
  const user = (await rl.question("you> ")).trim();
  if (!user) continue;
  messages.push({ role: "user", content: user });

  const resp = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.XAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: "grok-4.3", messages, stream: true }),
  });

  process.stdout.write("grok> ");
  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "", reply = "";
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
      const delta = JSON.parse(data).choices[0].delta.content;
      if (delta) { reply += delta; process.stdout.write(delta); }
    }
  }
  console.log("\n");
  messages.push({ role: "assistant", content: reply });
}
```

## Enhancements

- **Trim history** to control cost (see [Cost control](../05-production-patterns/01-cost-control.md)).
- **System persona:** edit the system prompt to change tone/role.
- **Retries:** wrap calls for resilience ([Rate limits & retries](../05-production-patterns/02-rate-limits-and-retries.md)).
- **Reasoning:** add `reasoning_effort="high"` for harder questions.

## Related

- [Your first request](../01-getting-started/03-first-request.md)
- [Streaming](../02-api-reference/10-streaming.md)
- [Reasoning recipe](02-reasoning-with-grok.md)
