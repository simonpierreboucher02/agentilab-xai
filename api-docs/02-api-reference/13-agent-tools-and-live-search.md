# Agent Tools & Live Search

> **Live Search (`search_parameters`) is deprecated.** Use the **Agent Tools API** — server-side `web_search`, `x_search`, `code_interpreter`, and collections search that Grok orchestrates for you.

## Deprecation notice

> **Warning:** The legacy Live Search feature (the `search_parameters` field) is **deprecated**. Calls relying on it return an error:
>
> > "Live search is deprecated. Please switch to the Agent Tools API: https://docs.x.ai/docs/guides/tools/overview"
>
> Migrate web/X search to the **Agent Tools API** described below.

## What are Agent Tools?

Agent Tools are **server-side** tools that run on xAI's infrastructure. Unlike [function tools](08-tool-use-and-function-calling.md) (which you execute), you just declare them and xAI runs the full reasoning + tool loop, returning a final, cited answer.

| Tool | `type` | What it does |
|------|--------|--------------|
| Web Search | `web_search` | Searches the internet and reads pages. |
| X Search | `x_search` | Searches posts, users, and threads on X. |
| Code Interpreter | `code_interpreter` | Runs Python in a sandbox (data analysis, math, simulations). |
| Collections Search | (collections) | Queries documents you've uploaded. |

## How the loop works (server-side)

1. You send a request with one or more Agent Tools in `tools`.
2. Grok analyzes the question and decides which tools to invoke.
3. xAI executes them server-side (search, fetch, run code), possibly iterating.
4. Grok composes a final answer **with citations**.
5. You receive one response — no client-side loop needed.

`usage.num_sources_used` reports how many sources were consulted; each search is billed via `search_price`.

## Enabling tools

```json
"tools": [
  { "type": "web_search" },
  { "type": "x_search" },
  { "type": "code_interpreter" }
]
```

## cURL — web + X search

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [{"role": "user", "content": "What did xAI announce most recently? Cite sources."}],
    "tools": [{"type": "web_search"}, {"type": "x_search"}]
  }'
```

## Python — web search

```python
from openai import OpenAI
import os

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[{"role": "user", "content": "Summarize today's top AI news with sources."}],
    tools=[{"type": "web_search"}],
)
print(resp.choices[0].message.content)
print("sources used:", resp.usage.num_sources_used)
```

## Python — code interpreter

```python
resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[{"role": "user", "content": "Compute the standard deviation of [4, 8, 15, 16, 23, 42] and show the steps."}],
    tools=[{"type": "code_interpreter"}],
)
print(resp.choices[0].message.content)
```

## Citations

When search tools run, the answer includes source attribution. Inspect the response content (and `num_sources_used`) and surface citations to your users for trust and compliance.

> **Note:** `web_search` can optionally include relevant images in the answer when image search is enabled. Check the current options at [docs.x.ai/developers/tools/web-search](https://docs.x.ai/developers/tools/web-search).

## Combining with function tools

You can mix server-side Agent Tools and your own `function` tools in the same `tools` array. Grok will call your functions (returning `tool_calls` for you to execute) and run Agent Tools itself, as needed.

## When to use what

| Need | Use |
|------|-----|
| Current events, prices, "what's new" | `web_search` |
| Social signal / X discussion | `x_search` |
| Math, data crunching, simulations | `code_interpreter` |
| Your private documents | collections search |
| Calling your own backend/APIs | function tools (you execute) |

## Migrating from Live Search

| Old (deprecated) | New (Agent Tools) |
|------------------|-------------------|
| `search_parameters: {...}` | `tools: [{"type": "web_search"}, ...]` |
| Implicit search config | Per-tool config objects |
| — | Server-side multi-step loop + citations |

## Related

- [Tool use & function calling](08-tool-use-and-function-calling.md)
- [RAG with Grok](../04-agent-integrations/05-rag-with-grok.md)
- [Tools Overview (xAI docs)](https://docs.x.ai/docs/guides/tools/overview)
