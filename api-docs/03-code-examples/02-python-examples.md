# Python Examples

> Complete, runnable Python recipes using both the `requests` library and the official `openai` SDK pointed at xAI.

## Install

```bash
pip install openai requests python-dotenv
```

```python
import os
from openai import OpenAI

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")
```

## Basic chat (SDK)

```python
resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[{"role": "user", "content": "Explain recursion in one sentence."}],
)
print(resp.choices[0].message.content)
```

## Basic chat (requests)

```python
import os, requests

r = requests.post(
    "https://api.x.ai/v1/chat/completions",
    headers={"Authorization": f"Bearer {os.environ['XAI_API_KEY']}"},
    json={"model": "grok-4.3", "messages": [{"role": "user", "content": "Hi"}]},
)
r.raise_for_status()
print(r.json()["choices"][0]["message"]["content"])
```

## Multi-turn conversation

```python
messages = [{"role": "system", "content": "You are a helpful tutor."}]

def ask(text):
    messages.append({"role": "user", "content": text})
    r = client.chat.completions.create(model="grok-4.3", messages=messages)
    reply = r.choices[0].message.content
    messages.append({"role": "assistant", "content": reply})
    return reply

print(ask("What is a derivative?"))
print(ask("Give me an example."))
```

## Streaming

```python
stream = client.chat.completions.create(
    model="grok-4.3",
    messages=[{"role": "user", "content": "Write a short story opening."}],
    stream=True,
)
for chunk in stream:
    piece = chunk.choices[0].delta.content
    if piece:
        print(piece, end="", flush=True)
print()
```

## Reasoning

```python
resp = client.chat.completions.create(
    model="grok-4.3",
    reasoning_effort="high",
    messages=[{"role": "user", "content": "Is 1,000,003 prime? Explain."}],
)
print(resp.choices[0].message.content)
print("reasoning tokens:", resp.usage.completion_tokens_details.reasoning_tokens)
```

## Vision

```python
import base64

with open("diagram.png", "rb") as f:
    b64 = base64.b64encode(f.read()).decode()

resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "Explain this diagram."},
            {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{b64}"}},
        ],
    }],
)
print(resp.choices[0].message.content)
```

## Structured output (Pydantic)

```python
from pydantic import BaseModel
import json

class Invoice(BaseModel):
    number: str
    total: float
    currency: str

resp = client.chat.completions.create(
    model="grok-4.3",
    temperature=0,
    messages=[{"role": "user", "content": "Invoice #A-42, total 199.99 USD."}],
    response_format={
        "type": "json_schema",
        "json_schema": {"name": "invoice", "strict": True, "schema": Invoice.model_json_schema()},
    },
)
invoice = Invoice.model_validate_json(resp.choices[0].message.content)
print(invoice)
```

## Function calling (full loop)

```python
import json

tools = [{
    "type": "function",
    "function": {
        "name": "add",
        "description": "Add two numbers.",
        "parameters": {
            "type": "object",
            "properties": {"a": {"type": "number"}, "b": {"type": "number"}},
            "required": ["a", "b"],
        },
    },
}]

def add(a, b):
    return a + b

messages = [{"role": "user", "content": "What is 21 plus 21?"}]
resp = client.chat.completions.create(model="grok-4.3", messages=messages, tools=tools)
msg = resp.choices[0].message

if msg.tool_calls:
    messages.append(msg)
    for call in msg.tool_calls:
        args = json.loads(call.function.arguments)
        result = add(**args)
        messages.append({"role": "tool", "tool_call_id": call.id, "content": str(result)})
    final = client.chat.completions.create(model="grok-4.3", messages=messages, tools=tools)
    print(final.choices[0].message.content)
```

## Agent Tools (web search)

```python
resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[{"role": "user", "content": "What's the latest from xAI? Cite sources."}],
    tools=[{"type": "web_search"}],
)
print(resp.choices[0].message.content)
print("sources:", resp.usage.num_sources_used)
```

## Image generation

```python
img = client.images.generate(model="grok-imagine-image", prompt="A cozy cabin in snow", n=1)
print(img.data[0].url)
```

## List models

```python
for m in client.models.list().data:
    print(m.id)
```

## Robust wrapper with retries

```python
import time, random

def chat(messages, model="grok-4.3", **kwargs):
    for attempt in range(5):
        try:
            return client.chat.completions.create(model=model, messages=messages, **kwargs)
        except Exception as e:
            status = getattr(e, "status_code", None)
            if status in (429, 500, 502, 503, 504):
                time.sleep((2 ** attempt) + random.random())
                continue
            raise
    raise RuntimeError("retries exhausted")
```

## Related

- [JavaScript examples](03-javascript-examples.md)
- [OpenAI SDK compatibility](05-openai-sdk-compatibility.md)
- [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md)
