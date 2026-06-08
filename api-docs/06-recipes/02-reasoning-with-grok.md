# Recipe: Reasoning with Grok

> Use Grok's native reasoning to solve a multi-step problem, inspect the reasoning trace, and track reasoning-token cost.

## Goal

Solve a word problem with `reasoning_effort: "high"`, print the answer separately from the reasoning, and report `reasoning_tokens`.

## Python

```python
import os
from openai import OpenAI

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

problem = (
    "A farmer has chickens and cows. There are 30 heads and 74 legs total. "
    "How many chickens and how many cows are there? Explain your steps."
)

resp = client.chat.completions.create(
    model="grok-4.3",
    reasoning_effort="high",
    max_tokens=800,
    messages=[{"role": "user", "content": problem}],
)

msg = resp.choices[0].message
print("ANSWER:\n", msg.content, "\n")
print("REASONING TRACE:\n", getattr(msg, "reasoning_content", "(none)"), "\n")

u = resp.usage
print(f"tokens: prompt={u.prompt_tokens} "
      f"completion={u.completion_tokens} "
      f"reasoning={u.completion_tokens_details.reasoning_tokens}")
print("cost ticks:", u.cost_in_usd_ticks)
```

## cURL

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "reasoning_effort": "high",
    "max_tokens": 800,
    "messages": [{"role": "user", "content": "30 heads, 74 legs, chickens and cows. How many of each?"}]
  }' | jq '{answer: .choices[0].message.content, reasoning_tokens: .usage.completion_tokens_details.reasoning_tokens}'
```

## Choosing effort by difficulty

```python
def solve(question, hard=False):
    return client.chat.completions.create(
        model="grok-4.3",
        reasoning_effort="high" if hard else "low",
        messages=[{"role": "user", "content": question}],
    ).choices[0].message.content

print(solve("What's 2+2?", hard=False))                 # low effort
print(solve("Prove the infinitude of primes.", hard=True))  # high effort
```

## Streaming reasoning + answer separately

```python
stream = client.chat.completions.create(
    model="grok-4.3", reasoning_effort="high", stream=True,
    messages=[{"role": "user", "content": "Why does ice float on water?"}],
)
print("[thinking] ", end="")
in_answer = False
for chunk in stream:
    d = chunk.choices[0].delta
    if getattr(d, "reasoning_content", None):
        print(d.reasoning_content, end="", flush=True)
    if d.content:
        if not in_answer:
            print("\n\n[answer] ", end="")
            in_answer = True
        print(d.content, end="", flush=True)
print()
```

## Cost awareness

> **Warning:** Reasoning tokens are billed as output. `high` effort on simple tasks wastes money. Match effort to difficulty, cap `max_tokens`, and log `reasoning_tokens`. See [Reasoning](../02-api-reference/12-reasoning.md) and [Cost control](../05-production-patterns/01-cost-control.md).

## When to reach for reasoning

| Task | Effort |
|------|--------|
| Arithmetic word problems | high |
| Proofs / logic | high |
| Code review / debugging | high |
| Multi-step planning | high |
| Summaries / lookups | low / non-reasoning |

## Related

- [Reasoning reference](../02-api-reference/12-reasoning.md)
- [Responses API](../02-api-reference/03-responses-api.md)
- [Cost control](../05-production-patterns/01-cost-control.md)
