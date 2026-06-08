# Models & Pricing

> The Grok model catalog, how to discover it programmatically, and how xAI bills you — including the "USD ticks" and per-token price fields the API actually returns.

> **Warning:** Pricing and model availability change frequently. The numbers below were accurate at the time of writing (mid-2026). **Always confirm current pricing at [docs.x.ai/developers/models](https://docs.x.ai/developers/models)** and the live model list against `GET /v1/models`.

## Discovering models programmatically

Three endpoints expose the catalog (see [Models endpoints](../02-api-reference/02-models.md)):

| Endpoint | Use |
|----------|-----|
| `GET /v1/models` | Simple list of all models with per-token prices. |
| `GET /v1/language-models` | Rich metadata: modalities, version, aliases, search price. |
| `GET /v1/image-generation-models` | Image models: `max_prompt_length`, `image_price`, aliases. |

```bash
curl https://api.x.ai/v1/language-models \
  -H "Authorization: Bearer $XAI_API_KEY"
```

## Text / chat models

| Model | Context | Modalities | Role |
|-------|---------|-----------|------|
| `grok-4.3` | up to 1,000,000 tokens | text + image → text | **Flagship, recommended default.** Reasoning, function calling, structured outputs. |
| `grok-4.20-0309-reasoning` | large | text + image → text | Dated reasoning variant. |
| `grok-4.20-0309-non-reasoning` | large | text + image → text | Faster, no reasoning trace. |
| `grok-4.20-multi-agent-0309` | large | text + image → text | Multi-agent reasoning; lower rate limits. |
| `grok-build-0.1` | 256k tokens | text → text | Agentic coding model. |

Aliases such as `grok-4.20-non-reasoning-latest` resolve to a current dated build. Older names (`grok-3`, `grok-2-vision`, `grok-4-0709`, `grok-code-fast-1`) may be retired or redirected — verify via `/v1/models`.

## Media models (Grok Imagine)

| Model | Output | Endpoint |
|-------|--------|----------|
| `grok-imagine-image` | image | `POST /v1/images/generations` |
| `grok-imagine-image-quality` | image (higher quality) | `POST /v1/images/generations` |
| `grok-imagine-video` | video | (Imagine video) |
| `grok-imagine-video-1.5-preview` | video (preview) | (Imagine video) |

## Token pricing (approximate, mid-2026)

Prices are **per million tokens**, USD.

| Model | Input | Cached input | Output |
|-------|-------|--------------|--------|
| `grok-4.3` | $1.25 | $0.20 | $2.50 |
| `grok-4.20` family | ~$2.00 | ~$0.20 | ~$6.00 |
| `grok-build-0.1` | ~$1.00 | ~$0.20 | ~$2.00 |

> **Note:** Long contexts may bill at a higher tier once the request crosses the model's `long_context_threshold` (commonly ~200,000 tokens). Server-side search tools add a per-source / per-search charge — see `search_price` in `GET /v1/language-models`.

### Cached input is cheap

Repeated prompt prefixes (system prompts, few-shot examples, large RAG context) are cached automatically and billed at the `cached_prompt_text_token_price` (≈ $0.20/M, ~85% off). The response reports `usage.prompt_tokens_details.cached_tokens`. Structure prompts with the stable part first to maximize cache hits. See [Cost control](../05-production-patterns/01-cost-control.md).

## Understanding price fields in the API

`GET /v1/models` returns prices as **integers** ("ticks"), not dollars. Fields include:

| Field | Meaning |
|-------|---------|
| `prompt_text_token_price` | Price per input text token (tick units). |
| `cached_prompt_text_token_price` | Price per cached input token. |
| `prompt_image_token_price` | Price per input image token. |
| `completion_text_token_price` | Price per output text token. |
| `search_price` | Price per search/source (Agent Tools). |
| `image_price` | Price per generated image (image models). |
| `long_context_threshold` | Token count above which long-context pricing applies. |

These ticks are in a "ten-thousandths of a cent per token" style scale. For example, a `prompt_text_token_price` of `12500` corresponds to $1.25 per million tokens:

```
12500 ticks/token × 1,000,000 tokens = 12,500,000,000 ticks
$1.25 / 1,000,000 tokens  ⇒  $0.00000125 per token
```

> **Note:** Treat the dollar conversion as approximate and always cross-check the human-readable pricing page. The authoritative billed cost for a request is in `usage.cost_in_usd_ticks` on the response.

### `cost_in_usd_ticks`

Each chat/image response carries `usage.cost_in_usd_ticks` — the exact cost of *that* request in USD ticks. Divide by the appropriate scale to get dollars. This is the most reliable per-request cost signal; log it. See [Cost & billing](../01-getting-started/05-cost-and-billing.md).

## Rate-limit tiers

Rate limits scale with cumulative spend; tiers unlock automatically and never downgrade.

| Tier | Spend threshold | Standard model RPM | Standard model TPM |
|------|-----------------|--------------------|--------------------|
| T0 | $0 | 1.8K | 10M |
| T1 | $50 | 2.4K | 15M |
| T2 | $250 | 3.6K | 25M |
| T3 | $1,000 | 6K | 45M |
| T4 | $5,000 | 10K | 85M |
| Enterprise | on request | custom | custom |

Multi-agent and media models have lower limits. See [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md).

## Choosing a model

- **Default chat / agents:** `grok-4.3`.
- **Lowest latency, no reasoning trace:** a `*-non-reasoning` variant.
- **Hard reasoning / planning:** `grok-4.3` with `reasoning_effort: "high"`, or a multi-agent model.
- **Coding / agentic dev:** `grok-build-0.1`.
- **Images:** `grok-imagine-image` (or `-quality`).

## Next steps

- [Models endpoints](../02-api-reference/02-models.md)
- [Popular models](../07-reference/04-popular-models.md)
- [Cost & billing](../01-getting-started/05-cost-and-billing.md)
