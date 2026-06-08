# What is xAI?

> xAI is the AI company behind **Grok**. Its developer API serves the Grok family of large language and multimodal models over a clean, OpenAI- and Anthropic-compatible REST interface.

## Overview

**xAI** builds frontier AI models under the **Grok** brand. The **xAI API** exposes these models to developers at the base URL:

```
https://api.x.ai/v1
```

Grok models are general-purpose, large-context, reasoning-capable models with native vision input and a server-side **Agent Tools** layer that lets the model browse the web, search X (formerly Twitter), execute Python, and query your uploaded document collections — all without you writing an orchestration loop.

## What you can build

- **Chatbots and assistants** powered by `grok-4.3`, with optional reasoning and real-time web/X knowledge.
- **Agents** that call your functions, run server-side tools, and stream their work.
- **Vision applications** that read screenshots, charts, photos, and documents.
- **Structured data pipelines** that extract typed JSON via `response_format` JSON Schema.
- **Image generation** with the Grok Imagine models.
- **Drop-in replacements** for OpenAI or Anthropic backends with minimal code change.

## The compatibility story

A defining feature of the xAI API is **multi-protocol compatibility**. Three request "dialects" are accepted:

| Surface | Endpoint | SDK | Base URL |
|---------|----------|-----|----------|
| OpenAI Chat Completions | `POST /v1/chat/completions` | `openai` | `https://api.x.ai/v1` |
| OpenAI Responses | `POST /v1/responses` | `openai` | `https://api.x.ai/v1` |
| Anthropic Messages | `POST /v1/messages` | `anthropic` | `https://api.x.ai` |

This means a team already running on OpenAI or Anthropic can migrate to Grok by changing **two things**: the base URL and the model name. Your retry logic, streaming parser, tool-call handling, and structured-output code keep working.

> **Note:** The native and recommended surface for most apps is the OpenAI-compatible Chat Completions API. Use the Anthropic Messages or Responses surfaces only if you have existing code built around them.

## The Grok model family

xAI ships several lines of models. As of this writing the live catalog (queryable at `GET /v1/models`) includes:

| Model | Type | Notes |
|-------|------|-------|
| `grok-4.3` | Chat (reasoning) | Flagship. Text + image in, text out. Up to 1M-token context. **Recommended default.** |
| `grok-4.20-0309-reasoning` | Chat (reasoning) | Dated reasoning variant. |
| `grok-4.20-0309-non-reasoning` | Chat | Faster, no reasoning trace. |
| `grok-4.20-multi-agent-0309` | Chat (multi-agent) | Multi-agent reasoning; lower rate limits. |
| `grok-build-0.1` | Chat (coding/agentic) | Agentic coding; 256k context. |
| `grok-imagine-image` | Image gen | Grok Imagine image model. |
| `grok-imagine-image-quality` | Image gen | Higher-quality image model. |
| `grok-imagine-video` | Video gen | Grok Imagine video model. |
| `grok-imagine-video-1.5-preview` | Video gen | Preview video model. |

> **Warning:** Model availability changes frequently. Older names (`grok-3`, `grok-2-vision`, `grok-4-0709`, `grok-code-fast-1`) may exist as aliases or may be retired/redirected. **Always verify against the live `GET /v1/models` response** before hard-coding a model name. See [Models endpoints](../02-api-reference/02-models.md).

## Key technical properties

- **Reasoning:** Grok 4.x models reason natively. The response carries `reasoning_content`, and usage reports `completion_tokens_details.reasoning_tokens`. Steer depth with `reasoning_effort` (`low` / `high`).
- **Long context:** Grok 4.3 supports up to a 1,000,000-token context window. Pricing may switch to a long-context tier past a `long_context_threshold` (commonly ~200k tokens).
- **Prompt caching:** Repeated prompt prefixes are cached automatically and billed at a steep discount (`cached_prompt_text_token_price`). Usage reports `prompt_tokens_details.cached_tokens`.
- **Multimodality:** Input modalities are `["text", "image"]`; output modality is `["text"]` for chat models and `["image"]` for Imagine models.
- **Citations:** When server-side search tools run, responses include source attribution.

## Where xAI fits

xAI is a **first-party model provider** (like OpenAI or Anthropic), not an aggregator. You get direct access to Grok models, xAI-native features (Agent Tools, Grok Imagine, reasoning summaries), and xAI billing/rate-limit tiers. Because the API speaks OpenAI and Anthropic dialects, you keep portability without giving up native capabilities.

## Next steps

- [Core use cases](02-core-use-cases.md)
- [API design & authentication](03-api-design-and-auth.md)
- [Models & pricing](04-models-and-pricing.md)
- [Create an account & API key](../01-getting-started/01-create-account-and-api-key.md)
