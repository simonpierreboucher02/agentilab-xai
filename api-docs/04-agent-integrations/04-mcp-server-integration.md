# MCP Server Integration

> Connect Grok to tools exposed by Model Context Protocol (MCP) servers by bridging MCP tool definitions to xAI function calling.

## What is MCP?

The **Model Context Protocol (MCP)** is an open standard for exposing tools, resources, and prompts to LLM apps via a uniform server interface. An MCP **server** advertises tools (with JSON-Schema inputs); an MCP **client** discovers and invokes them.

The xAI API does not parse MCP directly — instead you **bridge** MCP tools into xAI's `tools` array as `function` tools, run Grok's tool loop, and dispatch calls to the MCP server.

## Architecture

```
User → Your App (MCP client) ──► xAI /v1/chat/completions  (function tools)
                    │                         │
                    │             tool_calls  ▼
                    └───────────── MCP server (executes tool) ──► result ──► back to Grok
```

## Bridging MCP tools to xAI function specs

Convert each MCP tool descriptor into an OpenAI-style function spec:

```python
def mcp_tool_to_xai(mcp_tool):
    return {
        "type": "function",
        "function": {
            "name": mcp_tool["name"],
            "description": mcp_tool.get("description", ""),
            "parameters": mcp_tool["inputSchema"],  # MCP inputSchema is JSON Schema
        },
    }

# Suppose your MCP client returned this list:
mcp_tools = [
    {"name": "list_files", "description": "List files in a dir.",
     "inputSchema": {"type": "object", "properties": {"path": {"type": "string"}}, "required": ["path"]}},
]

xai_tools = [mcp_tool_to_xai(t) for t in mcp_tools]
```

## The loop: Grok ⇄ MCP

```python
from openai import OpenAI
import os, json

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

def call_mcp_tool(name, arguments):
    """Dispatch to your MCP client. Replace with a real MCP call."""
    # e.g. mcp_client.call_tool(name=name, arguments=arguments)
    return {"stub": f"called {name} with {arguments}"}

def run_with_mcp(user_input, xai_tools, max_steps=8):
    messages = [
        {"role": "system", "content": "You can use MCP-backed tools."},
        {"role": "user", "content": user_input},
    ]
    for _ in range(max_steps):
        resp = client.chat.completions.create(model="grok-4.3", messages=messages, tools=xai_tools)
        msg = resp.choices[0].message
        if not msg.tool_calls:
            return msg.content
        messages.append(msg)
        for call in msg.tool_calls:
            args = json.loads(call.function.arguments or "{}")
            result = call_mcp_tool(call.function.name, args)
            messages.append({"role": "tool", "tool_call_id": call.id, "content": json.dumps(result)})
    return "Max steps reached."

print(run_with_mcp("List files in /tmp.", xai_tools))
```

## Handling MCP resources & prompts

- **Resources** (read-only context like files/DB rows): fetch via MCP and inject into a `system` or `user` message, or expose a `read_resource` function tool.
- **Prompts** (server-provided templates): fetch the rendered prompt from MCP and use it as your message content.

## Multiple MCP servers

Aggregate tools from several servers; **namespace tool names** to avoid collisions (e.g. `fs__list_files`, `db__query`) and route by prefix when dispatching:

```python
def dispatch(name, args):
    server, _, tool = name.partition("__")
    return clients[server].call_tool(tool, args)
```

## Best practices

- **Validate** MCP `inputSchema` and tool outputs before passing to/from Grok.
- **Restrict** which MCP tools you expose to the model (allowlist).
- **Sandbox & confirm** destructive operations.
- **Bound** the loop and log per-step `cost_in_usd_ticks`.
- **Stream** the loop for responsiveness (see [Streaming agents](03-streaming-agents.md)).

## Related

- [Tool calling](02-tool-calling.md)
- [Using Grok as an LLM agent tool](01-llm-agent-tool.md)
- [Tool use & function calling](../02-api-reference/08-tool-use-and-function-calling.md)
