# Cost Control

> Practical techniques to keep xAI spend predictable: cap output, exploit prompt caching, right-size reasoning, and track per-request cost.

## Track cost from the response

Every chat/image response includes `usage.cost_in_usd_ticks` — the exact billed cost. Log it with context so you can attribute spend.

```python
resp = client.chat.completions.create(model="grok-4.3", messages=msgs)
log.info("cost", extra={
    "ticks": resp.usage.cost_in_usd_ticks,
    "prompt": resp.usage.prompt_tokens,
    "cached": resp.usage.prompt_tokens_details.cached_tokens,
    "completion": resp.usage.completion_tokens,
    "reasoning": resp.usage.completion_tokens_details.reasoning_tokens,
    "user_id": current_user_id,
    "feature": "chat",
})
```

## Lever 1 — Cap output with `max_tokens`

Output (including reasoning) is the priciest part. Always set a ceiling:

```python
client.chat.completions.create(model="grok-4.3", messages=msgs, max_tokens=400)
```

## Lever 2 — Maximize prompt caching

Cached input tokens are ~85% cheaper (≈ $0.20/M vs $1.25/M for grok-4.3). Put **stable** content first (system prompt, few-shot examples, RAG context) and vary only the tail.

```python
# Cacheable prefix stays byte-identical across requests
messages = [
    {"role": "system", "content": STABLE_SYSTEM_PROMPT},
    {"role": "user", "content": STABLE_REFERENCE_CONTEXT},
    {"role": "user", "content": user_question},   # only this changes
]
```

Confirm hits via `usage.prompt_tokens_details.cached_tokens`.

## Lever 3 — Right-size reasoning

Reasoning tokens bill as output. Use `low` effort or a `*-non-reasoning` model for easy tasks; reserve `high` for genuinely hard ones.

| Task | Setting |
|------|---------|
| FAQ / classification | non-reasoning or `low` |
| Summaries | `low` |
| Math/logic/planning | `high` |

See [Reasoning](../02-api-reference/12-reasoning.md).

## Lever 4 — Choose the right model

Read live prices from `GET /v1/models` and pick the cheapest model that meets quality. A non-reasoning or smaller model often suffices.

## Lever 5 — Trim conversation history

Don't resend an ever-growing transcript. Summarize older turns or keep a sliding window:

```python
def trim(messages, keep=10):
    system = [m for m in messages if m["role"] == "system"][:1]
    rest = [m for m in messages if m["role"] != "system"]
    return system + rest[-keep:]
```

## Lever 6 — Use search tools deliberately

Each `web_search` / `x_search` adds `search_price` per source. Only enable Agent Tools when freshness/grounding is needed; check `num_sources_used`.

## Lever 7 — Estimate before sending

Use `/v1/tokenize-text` to count input tokens and pre-compute cost for large prompts; reject or chunk oversized inputs. See [Tokenize text](../02-api-reference/06-tokenize-text.md).

## Budgets & guardrails

```python
DAILY_TICK_BUDGET = 50_000_000  # set to your dollar-equivalent

def spend_guard(today_ticks):
    if today_ticks >= DAILY_TICK_BUDGET:
        raise RuntimeError("Daily LLM budget reached — pausing.")
```

- Track cumulative ticks per day/user/feature.
- Alert at 50/80/100% of budget.
- Degrade gracefully (cheaper model, cached answer, or queue) at the cap.

## Quick checklist

- [ ] `max_tokens` set on every call.
- [ ] Stable prompt prefix for cache hits.
- [ ] `reasoning_effort` matched to task difficulty.
- [ ] Cheapest adequate model selected.
- [ ] History trimmed/summarized.
- [ ] `cost_in_usd_ticks` logged and budgeted.

## Related

- [Cost & billing](../01-getting-started/05-cost-and-billing.md)
- [Models & pricing](../00-overview/04-models-and-pricing.md)
- [Reasoning](../02-api-reference/12-reasoning.md)
