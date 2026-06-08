# xAI (Grok) API Documentation

> Ultra-detailed, runnable reference for the **xAI Grok API** — the developer platform behind Grok 4.3 and the Grok Imagine media models. OpenAI- and Anthropic-compatible, with first-class reasoning, vision, structured outputs, and server-side Agent Tools.

The xAI API exposes xAI's Grok family of models through a clean REST interface at `https://api.x.ai/v1`. It is a **drop-in replacement** for both the OpenAI Chat Completions API and the Anthropic Messages API: point your existing SDK at the xAI base URL, swap the model name, and you are running on Grok.

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [{"role": "user", "content": "Hello, Grok!"}]
  }'
```

---

## Quickstart (60 seconds)

1. **Create an account** at [console.x.ai](https://console.x.ai) and generate an API key (keys start with `xai-`).
2. **Export the key** so every example below works unchanged:
   ```bash
   export XAI_API_KEY="xai-...your-key..."
   ```
3. **Send your first request** with cURL (above) or the OpenAI SDK:
   ```python
   from openai import OpenAI
   import os

   client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")
   resp = client.chat.completions.create(
       model="grok-4.3",
       messages=[{"role": "user", "content": "Hello, Grok!"}],
   )
   print(resp.choices[0].message.content)
   ```

> **Note:** Authentication is always via the `Authorization: Bearer <key>` HTTP header — never a query parameter. Treat your key like a password.

---

## Why xAI?

| Capability | Summary |
|------------|---------|
| **OpenAI-compatible** | `/v1/chat/completions` is a true drop-in. Use the OpenAI SDK with `base_url="https://api.x.ai/v1"`. |
| **Anthropic-compatible** | `/v1/messages` accepts Anthropic-style requests. Use the Anthropic SDK with `base_url="https://api.x.ai"`. |
| **Responses API** | `/v1/responses` mirrors OpenAI's Responses API with reasoning summaries. |
| **Reasoning** | Grok 4.x models reason natively. Inspect `reasoning_content` and `reasoning_tokens`; steer with `reasoning_effort`. |
| **Vision** | Grok models accept image inputs via OpenAI-style `image_url` content parts. |
| **Agent Tools** | Server-side `web_search`, `x_search`, `code_interpreter`, and collections search — the model runs the loop for you. |
| **Image generation** | Grok Imagine models via `/v1/images/generations`. |
| **Long context** | Grok 4.3 supports up to a 1,000,000-token context window. |

---

## Documentation map

### 00 — Overview
- [What is xAI?](00-overview/01-what-is-xai.md)
- [Core use cases](00-overview/02-core-use-cases.md)
- [API design & authentication](00-overview/03-api-design-and-auth.md)
- [Models & pricing](00-overview/04-models-and-pricing.md)
- [Comparison vs OpenAI / Anthropic / OpenRouter](00-overview/05-comparison.md)

### 01 — Getting started
- [Create an account & API key](01-getting-started/01-create-account-and-api-key.md)
- [Authentication](01-getting-started/02-authentication.md)
- [Your first request](01-getting-started/03-first-request.md)
- [Environment variables](01-getting-started/04-environment-variables.md)
- [Cost & billing](01-getting-started/05-cost-and-billing.md)

### 02 — API reference
- [Chat completions](02-api-reference/01-chat-completions.md)
- [Models endpoints](02-api-reference/02-models.md)
- [Responses API](02-api-reference/03-responses-api.md)
- [Messages API (Anthropic compat)](02-api-reference/04-messages-anthropic-compat.md)
- [Image generation](02-api-reference/05-image-generation.md)
- [Tokenize text](02-api-reference/06-tokenize-text.md)
- [API key info](02-api-reference/07-api-key-info.md)
- [Tool use & function calling](02-api-reference/08-tool-use-and-function-calling.md)
- [Structured outputs](02-api-reference/09-structured-outputs.md)
- [Streaming](02-api-reference/10-streaming.md)
- [Vision & multimodal](02-api-reference/11-vision-and-multimodal.md)
- [Reasoning](02-api-reference/12-reasoning.md)
- [Agent Tools & Live Search](02-api-reference/13-agent-tools-and-live-search.md)
- [Common parameters](02-api-reference/14-common-parameters.md)
- [Errors & rate limits](02-api-reference/15-errors-and-rate-limits.md)
- [All endpoints](02-api-reference/16-all-endpoints.md)

### 03 — Code examples
- [cURL](03-code-examples/01-curl-examples.md)
- [Python](03-code-examples/02-python-examples.md)
- [JavaScript](03-code-examples/03-javascript-examples.md)
- [TypeScript](03-code-examples/04-typescript-examples.md)
- [OpenAI SDK compatibility](03-code-examples/05-openai-sdk-compatibility.md)
- [Anthropic SDK compatibility](03-code-examples/06-anthropic-sdk-compatibility.md)
- [Node + Express backend](03-code-examples/07-node-express-backend.md)

### 04 — Agent integrations
- [Using Grok as an LLM agent tool](04-agent-integrations/01-llm-agent-tool.md)
- [Tool calling](04-agent-integrations/02-tool-calling.md)
- [Streaming agents](04-agent-integrations/03-streaming-agents.md)
- [MCP server integration](04-agent-integrations/04-mcp-server-integration.md)
- [RAG with Grok](04-agent-integrations/05-rag-with-grok.md)

### 05 — Production patterns
- [Cost control](05-production-patterns/01-cost-control.md)
- [Rate limits & retries](05-production-patterns/02-rate-limits-and-retries.md)
- [Reliability & fallback](05-production-patterns/03-reliability-and-fallback.md)
- [Security & keys](05-production-patterns/04-security-and-keys.md)

### 06 — Recipes
- [Simple chat](06-recipes/01-simple-chat.md)
- [Reasoning with Grok](06-recipes/02-reasoning-with-grok.md)
- [Vision / image understanding](06-recipes/03-vision-image-understanding.md)
- [Image generation](06-recipes/04-image-generation.md)
- [Structured extraction](06-recipes/05-structured-extraction.md)

### 07 — Reference
- [Glossary](07-reference/01-glossary.md)
- [FAQ](07-reference/02-faq.md)
- [Troubleshooting](07-reference/03-troubleshooting.md)
- [Popular models](07-reference/04-popular-models.md)
- [Links & resources](07-reference/05-links-and-resources.md)

---

## At a glance

| Item | Value |
|------|-------|
| Base URL | `https://api.x.ai/v1` |
| Auth header | `Authorization: Bearer $XAI_API_KEY` |
| Key prefix | `xai-` |
| Default chat model | `grok-4.3` |
| OpenAI base URL | `https://api.x.ai/v1` |
| Anthropic base URL | `https://api.x.ai` |
| Console | [console.x.ai](https://console.x.ai) |
| Official docs | [docs.x.ai](https://docs.x.ai) |

> All examples in this documentation use the `XAI_API_KEY` environment variable. Never hard-code a real key in source, commits, or client-side code.
