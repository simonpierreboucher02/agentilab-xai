# Reasoning

> Grok 4.x models reason natively. Steer depth with `reasoning_effort`, read the trace from `reasoning_content`, and track cost via `reasoning_tokens`.

## Reasoning vs non-reasoning models

| Variant | Behavior |
|---------|----------|
| Reasoning (e.g. `grok-4.3`, `grok-4.20-0309-reasoning`) | Performs internal reasoning; returns `reasoning_content` and `reasoning_tokens`. |
| Non-reasoning (e.g. `grok-4.20-0309-non-reasoning`) | Answers directly; lower latency and cost. |
| Multi-agent (e.g. `grok-4.20-multi-agent-0309`) | Coordinates multiple reasoning passes; lower rate limits, best for hard problems. |

## Controlling effort

The `reasoning_effort` parameter trades quality for latency/cost:

| Value | Use when |
|-------|----------|
| `low` | Simple tasks; want speed and lower cost. |
| `high` | Hard math, multi-step logic, planning, code review. |

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "reasoning_effort": "high",
    "messages": [{"role": "user", "content": "If a train leaves at 2pm going 60mph and another at 3pm going 80mph from the same station, when does the second catch up?"}]
  }'
```

## Reading reasoning from the response

```json
{
  "choices": [{
    "message": {
      "role": "assistant",
      "content": "The second train catches up at 7pm.",
      "reasoning_content": "First train distance = 60(t)... set equal..."
    },
    "finish_reason": "stop"
  }],
  "usage": {
    "completion_tokens": 320,
    "completion_tokens_details": {"reasoning_tokens": 240}
  }
}
```

| Field | Meaning |
|-------|---------|
| `message.content` | The final answer. |
| `message.reasoning_content` | The reasoning trace (may be summarized). |
| `usage.completion_tokens_details.reasoning_tokens` | Tokens spent reasoning (billed as output). |

## Python (OpenAI SDK)

```python
from openai import OpenAI
import os

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

resp = client.chat.completions.create(
    model="grok-4.3",
    reasoning_effort="high",
    messages=[{"role": "user", "content": "Prove that the square root of 2 is irrational."}],
)
msg = resp.choices[0].message
print("ANSWER:\n", msg.content)
print("\nREASONING:\n", getattr(msg, "reasoning_content", None))
print("\nreasoning tokens:", resp.usage.completion_tokens_details.reasoning_tokens)
```

## Responses API reasoning

In the [Responses API](03-responses-api.md), reasoning arrives as a `reasoning` output item with a `summary`, and you configure it with `reasoning: {"effort": "high"}` rather than `reasoning_effort`.

## Streaming reasoning

When streaming, reasoning tokens arrive in `delta.reasoning_content` chunks (before the answer's `delta.content`). You can show a "thinking…" indicator or stream the reasoning separately. See [Streaming](10-streaming.md).

## Cost implications

> **Warning:** Reasoning tokens are billed as **output** tokens. `reasoning_effort: "high"` can multiply output cost. For easy tasks, use `low` effort or a `*-non-reasoning` model. Bound spend with `max_tokens`. See [Cost control](../05-production-patterns/01-cost-control.md).

## When to use reasoning

| Task | Recommendation |
|------|----------------|
| Factual lookup / chit-chat | non-reasoning or `low` |
| Summarization | `low` |
| Math / logic puzzles | `high` |
| Multi-step planning / agents | `high` |
| Code generation & review | `high` |
| Hardest research problems | multi-agent model |

## Best practices

- Don't ask the model to "show your work" in the prompt — use `reasoning_content` instead; it's cleaner and separately billed.
- Cap `max_tokens` so a deep reasoning chain can't run away.
- Log `reasoning_tokens` to monitor where reasoning cost concentrates.

## Related

- [Reasoning recipe](../06-recipes/02-reasoning-with-grok.md)
- [Responses API](03-responses-api.md)
- [Common parameters](14-common-parameters.md)
