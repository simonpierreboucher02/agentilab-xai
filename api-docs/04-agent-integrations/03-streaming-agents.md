# Streaming Agents

> Stream an agent's reasoning, tool activity, and final answer to the user in real time — combining SSE streaming with the tool-calling loop.

## What to stream

A responsive agent surfaces three signals:

1. **Reasoning** — `delta.reasoning_content` (thinking indicator).
2. **Tool activity** — when `tool_calls` appear, show "calling X…".
3. **Answer** — `delta.content` token by token.

## The challenge with tool calls

Tool-call arguments arrive **incrementally** across `delta.tool_calls` chunks (the `arguments` string is split). You must accumulate them by index before parsing JSON, then execute, then start a new streamed turn with the tool results.

## Python — streaming agent loop

```python
from openai import OpenAI
import os, json

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

def stream_turn(messages, tools):
    """Stream one model turn; return (assistant_message, tool_calls)."""
    stream = client.chat.completions.create(
        model="grok-4.3", messages=messages, tools=tools, stream=True,
    )
    content = ""
    tool_calls = {}  # index -> {id, name, arguments}
    for chunk in stream:
        delta = chunk.choices[0].delta

        if getattr(delta, "reasoning_content", None):
            print(f"[thinking] {delta.reasoning_content}", end="", flush=True)

        if delta.content:
            content += delta.content
            print(delta.content, end="", flush=True)

        for tc in (delta.tool_calls or []):
            slot = tool_calls.setdefault(tc.index, {"id": "", "name": "", "arguments": ""})
            if tc.id:
                slot["id"] = tc.id
            if tc.function and tc.function.name:
                slot["name"] = tc.function.name
            if tc.function and tc.function.arguments:
                slot["arguments"] += tc.function.arguments

    return content, [tool_calls[i] for i in sorted(tool_calls)]


def run(user_goal, functions, tools, max_steps=6):
    messages = [
        {"role": "system", "content": "You are an agent. Use tools then answer."},
        {"role": "user", "content": user_goal},
    ]
    for _ in range(max_steps):
        content, calls = stream_turn(messages, tools)
        if not calls:
            return content
        # Reconstruct the assistant turn with tool_calls for the next request
        messages.append({
            "role": "assistant",
            "content": content or None,
            "tool_calls": [
                {"id": c["id"], "type": "function",
                 "function": {"name": c["name"], "arguments": c["arguments"]}}
                for c in calls
            ],
        })
        for c in calls:
            print(f"\n[tool] {c['name']}({c['arguments']})")
            result = functions[c["name"]](**json.loads(c["arguments"] or "{}"))
            messages.append({"role": "tool", "tool_call_id": c["id"], "content": json.dumps(result)})
    return "Max steps reached."
```

### Usage

```python
def get_price(symbol):
    return {"symbol": symbol, "price": 123.45}

specs = [{
    "type": "function",
    "function": {
        "name": "get_price",
        "description": "Get a stock price.",
        "parameters": {"type": "object", "properties": {"symbol": {"type": "string"}}, "required": ["symbol"]},
    },
}]

print(run("What's the price of TSLA? Then summarize.", {"get_price": get_price}, specs))
```

## Streaming to the browser (SSE event types)

From a backend, emit typed SSE events so the frontend can render distinct UI states:

```javascript
res.write(`event: reasoning\ndata: ${JSON.stringify({ text })}\n\n`);
res.write(`event: tool\ndata: ${JSON.stringify({ name, args })}\n\n`);
res.write(`event: answer\ndata: ${JSON.stringify({ delta })}\n\n`);
res.write(`event: done\ndata: {}\n\n`);
```

The frontend's `EventSource`/reader switches UI based on `event:` type. See the [Node + Express backend](../03-code-examples/07-node-express-backend.md) for the server scaffold.

## Server-side Agent Tools + streaming

When you use `web_search` / `x_search` / `code_interpreter`, xAI runs the loop server-side and streams the final answer (with citations) — you don't manage the tool round-trips yourself. Stream as usual and surface `num_sources_used`.

## Tips

- **Accumulate tool arguments by `index`**, not by order of arrival.
- **Flush often** for perceived speed; buffer partial SSE lines.
- **Cap steps & time**; show a stop button.
- **Persist** the assembled transcript for resumability.

## Related

- [Streaming](../02-api-reference/10-streaming.md)
- [Tool calling](02-tool-calling.md)
- [Node + Express backend](../03-code-examples/07-node-express-backend.md)
