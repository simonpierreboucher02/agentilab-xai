# Tool Use & Function Calling

> OpenAI-style function calling on Grok: define `tools`, let the model emit `tool_calls`, run them, and feed results back. Plus xAI's server-side Agent Tools.

## Two kinds of tools

| Kind | `type` | Who executes |
|------|--------|--------------|
| **Function tools** | `function` | **You** run the function and return the result. |
| **Server-side Agent Tools** | `web_search`, `x_search`, `code_interpreter`, … | **xAI** runs them and returns results inline. |

This page focuses on **function tools**. For server-side tools see [Agent Tools & Live Search](13-agent-tools-and-live-search.md).

## Defining function tools

```json
"tools": [
  {
    "type": "function",
    "function": {
      "name": "get_weather",
      "description": "Get the current weather for a city.",
      "parameters": {
        "type": "object",
        "properties": {
          "city": {"type": "string", "description": "City name"},
          "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]}
        },
        "required": ["city"]
      }
    }
  }
]
```

`tool_choice` controls selection:

| Value | Behavior |
|-------|----------|
| `"auto"` (default) | Model decides whether to call a tool. |
| `"none"` | Never call tools. |
| `"required"` | Must call some tool. |
| `{"type":"function","function":{"name":"get_weather"}}` | Force a specific tool. |

## The tool-calling loop

1. Send `messages` + `tools`.
2. If the model wants a tool, the response has `finish_reason: "tool_calls"` and `message.tool_calls`.
3. Execute each call locally; append a `tool` message with the result (keyed by `tool_call_id`).
4. Call again so the model can produce a final answer.

### Step 1 response (model requests a tool)

```json
{
  "choices": [{
    "index": 0,
    "message": {
      "role": "assistant",
      "content": null,
      "tool_calls": [{
        "id": "call_abc123",
        "type": "function",
        "function": {"name": "get_weather", "arguments": "{\"city\":\"Paris\"}"}
      }]
    },
    "finish_reason": "tool_calls"
  }]
}
```

## Full example (Python, OpenAI SDK)

```python
from openai import OpenAI
import os, json

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

tools = [{
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "Get the current weather for a city.",
        "parameters": {
            "type": "object",
            "properties": {"city": {"type": "string"}},
            "required": ["city"],
        },
    },
}]

def get_weather(city):
    # Replace with a real API call.
    return {"city": city, "temp_c": 18, "conditions": "partly cloudy"}

messages = [{"role": "user", "content": "What's the weather in Paris?"}]

# Step 1: model may request a tool
resp = client.chat.completions.create(model="grok-4.3", messages=messages, tools=tools)
msg = resp.choices[0].message

if msg.tool_calls:
    messages.append(msg)  # echo assistant turn with tool_calls
    for call in msg.tool_calls:
        args = json.loads(call.function.arguments)
        result = get_weather(**args)
        messages.append({
            "role": "tool",
            "tool_call_id": call.id,
            "content": json.dumps(result),
        })
    # Step 2: model produces the final answer using the tool result
    final = client.chat.completions.create(model="grok-4.3", messages=messages, tools=tools)
    print(final.choices[0].message.content)
else:
    print(msg.content)
```

## JavaScript (fetch) — requesting a tool

```javascript
const body = {
  model: "grok-4.3",
  messages: [{ role: "user", content: "Weather in Tokyo?" }],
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
};

const r = await fetch("https://api.x.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.XAI_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(body),
});
const data = await r.json();
console.log(data.choices[0].message.tool_calls);
```

## Parallel tool calls

The model may return multiple entries in `tool_calls` in one turn. Execute them all, append one `tool` message per `tool_call_id`, then call the API again.

## Best practices

- **Clear descriptions:** the `description` and parameter docs drive correct calls.
- **Strict schemas:** use `enum`, `required`, and types to constrain arguments.
- **Validate arguments** before executing — the model can hallucinate values.
- **Always append the assistant turn** with `tool_calls` before the `tool` results, or the next call will error.
- **Bound the loop:** cap the number of tool round-trips to avoid runaway cost.

## Legacy `live_search` tool variant

A legacy `live_search` tool type exists for backward compatibility, but **Live Search is deprecated**. Use the Agent Tools `web_search` / `x_search` instead — see [Agent Tools & Live Search](13-agent-tools-and-live-search.md).

## Related

- [Agent Tools & Live Search](13-agent-tools-and-live-search.md)
- [Tool calling (agents)](../04-agent-integrations/02-tool-calling.md)
- [Structured outputs](09-structured-outputs.md)
