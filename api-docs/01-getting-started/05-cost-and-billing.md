# Cost & Billing

> How xAI charges for the API, how to read per-request cost from the response, and how to keep spend predictable.

## How billing works

- You are billed **per token** for text (separate input/output rates) and **per image** for image generation.
- **Cached input tokens** bill at a steep discount (~$0.20/M vs ~$1.25/M for `grok-4.3`).
- **Server-side search tools** (Agent Tools) add a per-search/per-source charge (`search_price`).
- Billing is tied to your **team**; cumulative spend determines your **rate-limit tier**.

> **Warning:** Prices change. Confirm current rates at [docs.x.ai/developers/models](https://docs.x.ai/developers/models). See [Models & pricing](../00-overview/04-models-and-pricing.md) for the snapshot table.

## The most reliable cost signal: `cost_in_usd_ticks`

Every chat and image response includes the exact billed cost of that request:

```json
"usage": {
  "prompt_tokens": 1200,
  "completion_tokens": 350,
  "total_tokens": 1550,
  "prompt_tokens_details": {"cached_tokens": 1000},
  "completion_tokens_details": {"reasoning_tokens": 200},
  "num_sources_used": 0,
  "cost_in_usd_ticks": 4321
}
```

Log `cost_in_usd_ticks` per request, tag it with a user/feature ID, and you have precise cost attribution without estimating from token prices.

> **Note:** "Ticks" are an integer USD sub-unit. Treat the field as the authoritative relative cost; convert to dollars using xAI's current scale and reconcile against your console invoice.

## Estimating cost before you call

Rough formula (per request, dollars):

```
cost ≈ (input_tokens − cached_tokens) × input_price
     + cached_tokens                  × cached_price
     + output_tokens                  × output_price
     + reasoning_tokens               × output_price   # reasoning counts as output
     + searches                       × search_price
```

For `grok-4.3` (≈ $1.25/M in, $0.20/M cached, $2.50/M out):

| Scenario | Input | Cached | Output | Approx cost |
|----------|-------|--------|--------|-------------|
| Short Q&A | 500 | 0 | 200 | ~$0.0011 |
| RAG with cached context | 8,000 | 7,000 | 600 | ~$0.0040 |
| Long reasoning answer | 2,000 | 0 | 3,000 (incl. reasoning) | ~$0.0100 |

> **Note:** Reasoning tokens are billed as output tokens. High `reasoning_effort` can substantially increase cost — see [Reasoning](../02-api-reference/12-reasoning.md).

## Levers that cut cost

| Lever | Effect |
|-------|--------|
| Cap `max_tokens` / `max_output_tokens` | Bounds output (and reasoning) spend. |
| Maximize cache hits | Put stable content (system prompt, examples, RAG context) first. |
| Lower `reasoning_effort` | Fewer reasoning tokens for easy tasks. |
| Choose a `*-non-reasoning` model | No reasoning overhead when not needed. |
| Trim history | Don't resend the entire conversation forever; summarize. |
| Use search tools sparingly | Each search adds `search_price`. |

See [Cost control](../05-production-patterns/01-cost-control.md) for production patterns.

## Rate-limit tiers (spend-driven)

Higher cumulative spend automatically unlocks higher throughput; tiers never downgrade.

| Tier | Cumulative spend | Standard RPM | Standard TPM |
|------|------------------|--------------|--------------|
| T0 | $0 | 1.8K | 10M |
| T1 | $50 | 2.4K | 15M |
| T2 | $250 | 3.6K | 25M |
| T3 | $1,000 | 6K | 45M |
| T4 | $5,000 | 10K | 85M |

## Monitoring spend

- **Console:** Track usage and invoices in the [xAI Console](https://console.x.ai) Billing/Usage pages.
- **Per-request:** Aggregate `cost_in_usd_ticks` from your own logs.
- **Alerts:** Set budget alerts in the console where available; add app-side daily spend caps.

## Next steps

- [Models & pricing](../00-overview/04-models-and-pricing.md)
- [Cost control](../05-production-patterns/01-cost-control.md)
- [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md)
