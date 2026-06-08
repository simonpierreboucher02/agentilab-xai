# Using Grok as an LLM Agent Tool

> How to plug Grok into agent frameworks (LangChain, LlamaIndex, custom loops) as the reasoning engine — leveraging OpenAI compatibility.

## The core idea

Because xAI is OpenAI-compatible, **any framework that supports an OpenAI-compatible endpoint can use Grok** by setting the base URL to `https://api.x.ai/v1` and the model to `grok-4.3`.

## LangChain (Python)

```python
from langchain_openai import ChatOpenAI
import os

llm = ChatOpenAI(
    model="grok-4.3",
    api_key=os.environ["XAI_API_KEY"],
    base_url="https://api.x.ai/v1",
)

print(llm.invoke("Explain agents in one sentence.").content)
```

Use it anywhere a LangChain chat model is expected — chains, agents, tools, RAG.

## LangChain.js

```typescript
import { ChatOpenAI } from "@langchain/openai";

const llm = new ChatOpenAI({
  model: "grok-4.3",
  apiKey: process.env.XAI_API_KEY,
  configuration: { baseURL: "https://api.x.ai/v1" },
});

const res = await llm.invoke("Hello!");
console.log(res.content);
```

## LlamaIndex (Python)

```python
from llama_index.llms.openai_like import OpenAILike
import os

llm = OpenAILike(
    model="grok-4.3",
    api_base="https://api.x.ai/v1",
    api_key=os.environ["XAI_API_KEY"],
    is_chat_model=True,
)
print(llm.complete("Summarize RAG in one line."))
```

## A minimal custom agent loop

A self-contained ReAct-style loop using the OpenAI SDK and function tools:

```python
from openai import OpenAI
import os, json

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

TOOLS = {
    "search_docs": lambda query: f"(stub) results for: {query}",
    "calculator": lambda expr: str(eval(expr, {"__builtins__": {}})),
}

tool_specs = [
    {"type": "function", "function": {
        "name": "search_docs",
        "description": "Search internal docs.",
        "parameters": {"type": "object", "properties": {"query": {"type": "string"}}, "required": ["query"]},
    }},
    {"type": "function", "function": {
        "name": "calculator",
        "description": "Evaluate a math expression.",
        "parameters": {"type": "object", "properties": {"expr": {"type": "string"}}, "required": ["expr"]},
    }},
]

def run_agent(user_goal, max_steps=6):
    messages = [
        {"role": "system", "content": "You are an agent. Use tools when helpful, then answer."},
        {"role": "user", "content": user_goal},
    ]
    for _ in range(max_steps):
        resp = client.chat.completions.create(model="grok-4.3", messages=messages, tools=tool_specs)
        msg = resp.choices[0].message
        if not msg.tool_calls:
            return msg.content
        messages.append(msg)
        for call in msg.tool_calls:
            args = json.loads(call.function.arguments)
            result = TOOLS[call.function.name](**args)
            messages.append({"role": "tool", "tool_call_id": call.id, "content": result})
    return "Max steps reached."

print(run_agent("What is 144 * 12, and search docs for 'pricing'?"))
```

## Why Grok works well as an agent brain

- **Native reasoning** (`reasoning_effort: "high"`) improves planning and tool selection.
- **Server-side Agent Tools** (`web_search`, `x_search`, `code_interpreter`) offload web/search/code without a custom loop — see [Agent Tools](../02-api-reference/13-agent-tools-and-live-search.md).
- **Large context** (up to 1M tokens on grok-4.3) holds long histories and retrieved documents.
- **Structured outputs** make tool arguments and final results machine-parseable.

## Tips

- Set `tool_choice` to steer behavior (`auto`, `required`, or a specific function).
- Bound the loop (`max_steps`) and log `cost_in_usd_ticks` per step.
- Use `reasoning_effort: "high"` for planning steps, lower for simple actions.

## Related

- [Tool calling](02-tool-calling.md)
- [Streaming agents](03-streaming-agents.md)
- [MCP server integration](04-mcp-server-integration.md)
