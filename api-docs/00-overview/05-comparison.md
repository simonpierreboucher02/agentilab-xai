# Comparison: xAI vs OpenAI vs Anthropic vs OpenRouter

> Where the xAI Grok API sits among the major LLM platforms — and why its OpenAI + Anthropic compatibility makes migration nearly free.

## TL;DR

- **xAI** is a first-party provider (like OpenAI/Anthropic) that *also speaks both of their API dialects*. You get native Grok features plus drop-in portability.
- **OpenRouter** is an aggregator/router in front of many providers (including xAI). Use it for multi-provider routing; use xAI directly for native features and lowest hop count.

## Platform types

| Platform | Type | Models | Native API |
|----------|------|--------|-----------|
| **xAI** | First-party provider | Grok family | OpenAI- and Anthropic-compatible |
| **OpenAI** | First-party provider | GPT family | OpenAI |
| **Anthropic** | First-party provider | Claude family | Anthropic Messages |
| **OpenRouter** | Aggregator/router | Many (incl. Grok, GPT, Claude) | OpenAI-compatible |

## API compatibility matrix

| Feature | xAI | OpenAI | Anthropic | OpenRouter |
|---------|-----|--------|-----------|------------|
| OpenAI Chat Completions dialect | ✅ `/v1/chat/completions` | ✅ native | ❌ | ✅ |
| OpenAI Responses dialect | ✅ `/v1/responses` | ✅ native | ❌ | partial |
| Anthropic Messages dialect | ✅ `/v1/messages` | ❌ | ✅ native | partial |
| Function calling / tools | ✅ | ✅ | ✅ | ✅ |
| Structured outputs (JSON Schema) | ✅ | ✅ | ✅ (tool-based) | ✅ |
| Streaming (SSE) | ✅ | ✅ | ✅ | ✅ |
| Vision input | ✅ | ✅ | ✅ | ✅ |
| Native reasoning trace | ✅ `reasoning_content` | ✅ | ✅ (thinking) | passthrough |
| Server-side web/X search tools | ✅ Agent Tools | ✅ (some) | ✅ (some) | varies |
| Image generation | ✅ Grok Imagine | ✅ DALL·E/GPT image | ❌ | varies |

## Migrating to xAI

### From OpenAI

Change the base URL and model. Everything else stays:

```python
from openai import OpenAI
import os

# Before: client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])
client = OpenAI(
    api_key=os.environ["XAI_API_KEY"],
    base_url="https://api.x.ai/v1",
)
resp = client.chat.completions.create(
    model="grok-4.3",          # was "gpt-4o"
    messages=[{"role": "user", "content": "Hi"}],
)
```

### From Anthropic

```python
from anthropic import Anthropic
import os

client = Anthropic(
    api_key=os.environ["XAI_API_KEY"],
    base_url="https://api.x.ai",   # SDK appends /v1/messages
)
msg = client.messages.create(
    model="grok-4.3",              # was "claude-..."
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hi"}],
)
```

## xAI direct vs OpenRouter

| Dimension | xAI direct | OpenRouter |
|-----------|-----------|------------|
| Latency / hops | Fewest (direct) | Extra routing hop |
| Native Grok features | Full (Agent Tools, Imagine, reasoning summaries) | Subset / passthrough |
| Multi-provider fallback | DIY | Built-in |
| Billing | xAI tiers, `cost_in_usd_ticks` | OpenRouter credits |
| Best for | Grok-first apps, lowest cost/hop | Provider-agnostic routing |

> **Note:** You can use both — xAI direct for primary traffic, OpenRouter as a fallback route. See [Reliability & fallback](../05-production-patterns/03-reliability-and-fallback.md).

## When to choose xAI

- You want **Grok** specifically (its style, X/real-time knowledge, reasoning).
- You want **native** Agent Tools, Grok Imagine, or reasoning summaries.
- You want to **migrate an OpenAI or Anthropic app with minimal code change**.
- You want **very large context** (up to 1M tokens on Grok 4.3).

## Next steps

- [OpenAI SDK compatibility](../03-code-examples/05-openai-sdk-compatibility.md)
- [Anthropic SDK compatibility](../03-code-examples/06-anthropic-sdk-compatibility.md)
- [Models & pricing](04-models-and-pricing.md)
