# Tool Calling for Agents

> Patterns for robust multi-tool agents on Grok: routing between your functions and xAI's server-side Agent Tools, parallel calls, validation, and loop control.

## Two tool kinds, one array

You can mix both in `tools`:

```json
"tools": [
  {"type": "function", "function": {"name": "lookup_order", "parameters": {...}}},
  {"type": "web_search"},
  {"type": "code_interpreter"}
]
```

- **Function tools** → the model returns `tool_calls`; **you** execute and return results.
- **Agent Tools** (`web_search`, `x_search`, `code_interpreter`) → **xAI** executes server-side and returns results inline.

See [Tool use & function calling](../02-api-reference/08-tool-use-and-function-calling.md) and [Agent Tools](../02-api-reference/13-agent-tools-and-live-search.md).

## A reusable executor (Python)

```python
from openai import OpenAI
import os, json

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

class Agent:
    def __init__(self, system, functions, specs, model="grok-4.3", max_steps=8):
        self.model = model
        self.max_steps = max_steps
        self.functions = functions      # name -> callable
        self.specs = specs              # OpenAI tool specs
        self.messages = [{"role": "system", "content": system}]

    def _call(self, name, args_json):
        try:
            args = json.loads(args_json or "{}")
        except json.JSONDecodeError:
            return {"error": "invalid JSON arguments"}
        fn = self.functions.get(name)
        if not fn:
            return {"error": f"unknown tool {name}"}
        try:
            return {"result": fn(**args)}
        except Exception as e:
            return {"error": str(e)}

    def run(self, user_input):
        self.messages.append({"role": "user", "content": user_input})
        for _ in range(self.max_steps):
            resp = client.chat.completions.create(
                model=self.model, messages=self.messages, tools=self.specs,
            )
            msg = resp.choices[0].message
            if not msg.tool_calls:
                self.messages.append({"role": "assistant", "content": msg.content})
                return msg.content
            self.messages.append(msg)
            for call in msg.tool_calls:
                out = self._call(call.function.name, call.function.arguments)
                self.messages.append({
                    "role": "tool",
                    "tool_call_id": call.id,
                    "content": json.dumps(out),
                })
        return "Stopped: max steps reached."
```

### Usage

```python
def get_time(timezone="UTC"):
    return f"It is 12:00 in {timezone}."

specs = [{
    "type": "function",
    "function": {
        "name": "get_time",
        "description": "Return the current time in a timezone.",
        "parameters": {"type": "object", "properties": {"timezone": {"type": "string"}}},
    },
}]

agent = Agent("You are a helpful assistant.", {"get_time": get_time}, specs)
print(agent.run("What time is it in Tokyo?"))
```

## Parallel tool calls

One assistant turn may include several `tool_calls`. Execute them all (optionally concurrently), append one `tool` message per `tool_call_id`, then continue:

```python
import concurrent.futures as cf

def execute_all(tool_calls, functions):
    results = {}
    with cf.ThreadPoolExecutor() as ex:
        futures = {
            ex.submit(functions[c.function.name], **json.loads(c.function.arguments)): c.id
            for c in tool_calls
        }
        for fut in cf.as_completed(futures):
            results[futures[fut]] = fut.result()
    return results  # {tool_call_id: result}
```

## `tool_choice` strategies

| Goal | `tool_choice` |
|------|---------------|
| Let the model decide | `"auto"` (default) |
| Force a tool this turn | `"required"` |
| Force a specific tool | `{"type":"function","function":{"name":"lookup_order"}}` |
| Disable tools | `"none"` |

## Safety & reliability

- **Validate arguments** against your own checks before executing — the model can hallucinate values.
- **Sandbox dangerous operations** (filesystem, shell, payments) and require confirmation.
- **Bound the loop** with `max_steps` and a wall-clock timeout.
- **Track cost** by summing `cost_in_usd_ticks` across steps; Agent Tool searches add `search_price`.
- **Idempotency**: make tools safe to retry where possible.

## Related

- [Using Grok as an LLM agent tool](01-llm-agent-tool.md)
- [Streaming agents](03-streaming-agents.md)
- [Agent Tools & Live Search](../02-api-reference/13-agent-tools-and-live-search.md)
