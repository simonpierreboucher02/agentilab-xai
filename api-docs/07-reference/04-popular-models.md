# Popular Models

> A quick reference to the most-used Grok models, what they're for, and how to pick one. Always verify availability and pricing against the live API.

> **Warning:** Model names, context sizes, and prices change. Confirm with `GET /v1/models` / `/v1/language-models` and [docs.x.ai/developers/models](https://docs.x.ai/developers/models).

## Chat / text models

### `grok-4.3` — flagship (recommended default)

| Property | Value |
|----------|-------|
| Type | Reasoning chat |
| Modalities | text + image → text |
| Context | up to 1,000,000 tokens |
| Features | reasoning, function calling, structured outputs, vision |
| Pricing (approx) | ~$1.25/M in, ~$0.20/M cached, ~$2.50/M out |

Use for almost everything: chat, agents, RAG, reasoning, vision.

### `grok-4.20-0309-reasoning`

Dated reasoning build of the 4.20 line. Use when you want reasoning on a pinned 4.20 build. Higher token prices than 4.3 (~$2/$6 per M).

### `grok-4.20-0309-non-reasoning`

Faster, no reasoning trace. Good for latency-sensitive tasks that don't need deep reasoning.

### `grok-4.20-multi-agent-0309`

Multi-agent reasoning for the hardest problems. **Lower rate limits** — reserve for difficult queries.

### `grok-build-0.1`

Agentic coding model. 256k context. Tuned for code generation/agentic dev. Approx ~$1/M in, ~$2/M out.

## Image / video models (Grok Imagine)

| Model | Output | Use |
|-------|--------|-----|
| `grok-imagine-image` | image | Standard image generation. |
| `grok-imagine-image-quality` | image | Higher-quality hero assets. |
| `grok-imagine-video` | video | Video generation. |
| `grok-imagine-video-1.5-preview` | video | Preview video model. |

Use via `POST /v1/images/generations` (images). See [Image generation](../02-api-reference/05-image-generation.md).

## Older / aliased names

| Name | Status |
|------|--------|
| `grok-3` | May be retired or aliased — verify. |
| `grok-2-vision` | May be retired or aliased — verify. |
| `grok-4-0709` | Earlier Grok 4 build; may be redirected. |
| `grok-code-fast-1` | Earlier coding model; may be retired. |
| `*-latest` aliases | Resolve to current dated builds. |

> **Note:** Retired text model slugs are typically **redirected** to a current model (e.g. Grok 4.3) rather than erroring — but behavior/pricing then follow the new model. Pin dated builds for stability.

## Choosing a model

```
Need images?            → grok-imagine-image (or -quality)
Coding/agentic dev?     → grok-build-0.1
Hardest reasoning?      → grok-4.20-multi-agent-0309
Low latency, no trace?  → grok-4.20-0309-non-reasoning
Everything else?        → grok-4.3   (default)
```

## Decision table

| Priority | Pick |
|----------|------|
| Best general quality | `grok-4.3` |
| Largest context | `grok-4.3` (≈1M) |
| Lowest latency | non-reasoning variant |
| Deep reasoning | `grok-4.3` (effort high) / multi-agent |
| Coding | `grok-build-0.1` |
| Cost-sensitive | cheapest adequate model (read `/v1/models`) |
| Images | `grok-imagine-image` |

## Related

- [Models & pricing](../00-overview/04-models-and-pricing.md)
- [Models endpoints](../02-api-reference/02-models.md)
- [Reasoning](../02-api-reference/12-reasoning.md)
