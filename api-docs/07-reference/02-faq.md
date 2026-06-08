# FAQ

> Frequently asked questions about the xAI Grok API.

## Getting started

**What is the base URL?**
`https://api.x.ai/v1` for OpenAI-style endpoints. For the Anthropic SDK, use `https://api.x.ai` (it appends `/v1/messages`).

**How do I authenticate?**
Send `Authorization: Bearer $XAI_API_KEY`. Keys start with `xai-`. There is no query-param auth.

**Where do I get a key?**
The [xAI Console](https://console.x.ai) → API Keys. The secret is shown once at creation.

**What's the recommended default model?**
`grok-4.3` — the flagship chat/reasoning model with up to 1M-token context.

## Compatibility

**Is it really OpenAI-compatible?**
Yes. Point the OpenAI SDK at `base_url="https://api.x.ai/v1"` and use a Grok model. Streaming, tools, structured outputs, and vision all work.

**Can I use the Anthropic SDK?**
Yes, via `/v1/messages`. Set the SDK base URL to `https://api.x.ai`. See [Anthropic SDK compatibility](../03-code-examples/06-anthropic-sdk-compatibility.md).

**How do I migrate from OpenAI/Anthropic?**
Change the base URL and model name; keep the rest. See [Comparison](../00-overview/05-comparison.md).

**xAI direct or OpenRouter?**
Use xAI directly for native features (Agent Tools, Grok Imagine, reasoning summaries) and fewest hops. Use OpenRouter for multi-provider routing/fallback.

## Models

**How do I see available models?**
`GET /v1/models` (with prices), `GET /v1/language-models` (rich metadata), `GET /v1/image-generation-models`.

**Do old names like `grok-3` work?**
They may exist as aliases or be retired/redirected. Always verify against `/v1/models`.

**What's the context window?**
Up to 1,000,000 tokens for `grok-4.3`; `grok-build-0.1` is 256k. Check `/v1/language-models`.

## Reasoning

**How do I control reasoning?**
Set `reasoning_effort` to `low` or `high`. Read the trace from `reasoning_content` and cost from `completion_tokens_details.reasoning_tokens`.

**Are reasoning tokens billed?**
Yes — as output tokens. High effort costs more. See [Reasoning](../02-api-reference/12-reasoning.md).

## Features

**Does Grok support vision?**
Yes — send `image_url` content parts. See [Vision](../02-api-reference/11-vision-and-multimodal.md).

**Function calling?**
Yes, OpenAI-style `tools`/`tool_choice`/`tool_calls`. See [Tool use](../02-api-reference/08-tool-use-and-function-calling.md).

**Structured outputs?**
Yes, via `response_format` JSON Schema or JSON object. See [Structured outputs](../02-api-reference/09-structured-outputs.md).

**Streaming?**
Yes — `stream: true` yields SSE `data:` chunks. See [Streaming](../02-api-reference/10-streaming.md).

**Can Grok search the web?**
Yes, via Agent Tools (`web_search`, `x_search`). The older Live Search (`search_parameters`) is **deprecated**. See [Agent Tools](../02-api-reference/13-agent-tools-and-live-search.md).

**Image generation?**
Yes — `POST /v1/images/generations` with Grok Imagine models. See [Image generation](../02-api-reference/05-image-generation.md).

## Pricing & limits

**How is it priced?**
Per token (separate input/output), with cheap cached input and per-image image gen. See [Models & pricing](../00-overview/04-models-and-pricing.md).

**What's the exact cost of a call?**
`usage.cost_in_usd_ticks` on the response.

**What are the rate limits?**
RPM/TPM by tier; tiers unlock with cumulative spend (T0 $0 → T4 $5,000) and never downgrade. See [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md).

**What happens at the limit?**
HTTP `429`. Back off and retry. See [Rate limits & retries](../05-production-patterns/02-rate-limits-and-retries.md).

## Operations

**Is the API stateless?**
Yes — resend the full `messages` each turn. Prompt caching is transparent and doesn't change this.

**How do I keep cost down?**
Cap `max_tokens`, maximize cache hits, right-size `reasoning_effort`, trim history. See [Cost control](../05-production-patterns/01-cost-control.md).

**How do I count tokens?**
`POST /v1/tokenize-text`. See [Tokenize text](../02-api-reference/06-tokenize-text.md).

**Where can I check my key's status/permissions?**
`GET /v1/api-key`. See [API key info](../02-api-reference/07-api-key-info.md).

## Related

- [Troubleshooting](03-troubleshooting.md)
- [Glossary](01-glossary.md)
- [Links & resources](05-links-and-resources.md)
