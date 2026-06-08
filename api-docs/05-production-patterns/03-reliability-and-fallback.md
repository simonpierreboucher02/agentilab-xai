# Reliability & Fallback

> Keep your app responsive when xAI is slow, rate-limited, or unavailable: timeouts, retries, circuit breakers, model/provider fallback, and caching.

## Layered defenses

1. **Timeouts** — never block forever.
2. **Retries with backoff** — recover from transient 429/5xx ([details](02-rate-limits-and-retries.md)).
3. **Circuit breaker** — stop hammering a failing dependency.
4. **Fallback** — alternate model or provider.
5. **Caching** — serve known answers without a call.
6. **Graceful degradation** — a useful partial response beats an error.

## Timeouts

```python
from openai import OpenAI
import os

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1",
                timeout=60, max_retries=3)
```

Set per-call timeouts for streaming and long reasoning, and handle mid-stream disconnects by retrying or resuming.

## Model fallback (within xAI)

If the primary model errors or is saturated, fall back to another Grok model:

```python
MODELS = ["grok-4.3", "grok-4.20-0309-non-reasoning"]

def chat_with_model_fallback(messages, **kwargs):
    last_err = None
    for model in MODELS:
        try:
            return client.chat.completions.create(model=model, messages=messages, **kwargs)
        except Exception as e:
            last_err = e
            continue
    raise last_err
```

## Provider fallback (xAI ↔ another OpenAI-compatible provider)

Because xAI is OpenAI-compatible, you can fail over to another OpenAI-compatible endpoint by swapping the client:

```python
from openai import OpenAI
import os

primary = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")
backup  = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))  # or OpenRouter, etc.

def chat_failover(messages, **kwargs):
    try:
        return primary.chat.completions.create(model="grok-4.3", messages=messages, **kwargs)
    except Exception:
        return backup.chat.completions.create(model="gpt-4o", messages=messages, **kwargs)
```

> **Note:** Validate that fallback outputs meet your quality/format expectations; different models phrase and structure differently.

## Circuit breaker

Stop calling a failing dependency for a cooldown window:

```python
import time

class CircuitBreaker:
    def __init__(self, threshold=5, cooldown=30):
        self.threshold = threshold
        self.cooldown = cooldown
        self.failures = 0
        self.open_until = 0.0

    def allow(self):
        return time.monotonic() >= self.open_until

    def record(self, ok):
        if ok:
            self.failures = 0
        else:
            self.failures += 1
            if self.failures >= self.threshold:
                self.open_until = time.monotonic() + self.cooldown

breaker = CircuitBreaker()

def guarded_chat(messages, **kwargs):
    if not breaker.allow():
        raise RuntimeError("circuit open — using cache/fallback")
    try:
        resp = client.chat.completions.create(model="grok-4.3", messages=messages, **kwargs)
        breaker.record(True)
        return resp
    except Exception:
        breaker.record(False)
        raise
```

## Response caching

Cache deterministic prompts (e.g. `temperature=0`) keyed by a hash of inputs:

```python
import hashlib, json

cache = {}

def cache_key(model, messages, **kwargs):
    blob = json.dumps({"model": model, "messages": messages, **kwargs}, sort_keys=True)
    return hashlib.sha256(blob.encode()).hexdigest()

def cached_chat(messages, model="grok-4.3", **kwargs):
    key = cache_key(model, messages, **kwargs)
    if key in cache:
        return cache[key]
    resp = client.chat.completions.create(model=model, messages=messages, **kwargs)
    cache[key] = resp
    return resp
```

Use Redis/Memcached in production with a TTL.

## Graceful degradation

When all else fails, degrade instead of erroring:

- Return a cached or canned answer.
- Drop optional Agent Tools / vision and retry text-only.
- Lower `reasoning_effort` and `max_tokens` for a quick best-effort reply.
- Queue the request for async processing and tell the user.

## Health checks

Pre-flight `GET /v1/api-key` (or a tiny `GET /v1/models`) to detect blocked keys/outages before a batch. See [API key info](../02-api-reference/07-api-key-info.md).

## Reliability checklist

- [ ] Timeouts on every call (incl. streaming).
- [ ] Backoff + jitter retries for 429/5xx.
- [ ] Circuit breaker around the dependency.
- [ ] Model and/or provider fallback path.
- [ ] Caching for repeatable prompts.
- [ ] Degradation path that never 500s the user.

## Related

- [Rate limits & retries](02-rate-limits-and-retries.md)
- [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md)
- [Comparison](../00-overview/05-comparison.md)
