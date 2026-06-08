# Rate Limits & Retries

> How to stay within xAI's RPM/TPM limits and retry transient failures correctly with exponential backoff and jitter.

## The limits

Rate limits scale with cumulative spend; tiers unlock automatically and never downgrade.

| Tier | Spend | Standard RPM | Standard TPM |
|------|-------|--------------|--------------|
| T0 | $0 | 1.8K | 10M |
| T1 | $50 | 2.4K | 15M |
| T2 | $250 | 3.6K | 25M |
| T3 | $1,000 | 6K | 45M |
| T4 | $5,000 | 10K | 85M |

- **RPM** = requests/minute, **TPM** = tokens/minute, **per model**.
- Multi-agent and media models have lower limits.
- See your exact limits in the [console](https://console.x.ai). Numbers may change — confirm at [docs.x.ai/developers/rate-limits](https://docs.x.ai/developers/rate-limits).

## What to retry

| Status | Retry? | Strategy |
|--------|--------|----------|
| `429` | Yes | Respect `Retry-After`; else exponential backoff + jitter. |
| `500`, `502`, `503`, `504` | Yes | Exponential backoff + jitter. |
| `408` / network timeout | Yes | Backoff; consider idempotency. |
| `400`, `401`, `403`, `404`, `422` | No | Fix the request/key. |

## Exponential backoff with jitter (Python)

```python
import os, time, random, requests

RETRYABLE = {429, 500, 502, 503, 504}

def post_with_retry(payload, max_retries=6, base=0.5, cap=30):
    url = "https://api.x.ai/v1/chat/completions"
    headers = {"Authorization": f"Bearer {os.environ['XAI_API_KEY']}"}
    for attempt in range(max_retries):
        r = requests.post(url, headers=headers, json=payload, timeout=60)
        if r.status_code == 200:
            return r.json()
        if r.status_code in RETRYABLE:
            ra = r.headers.get("Retry-After")
            delay = float(ra) if ra else min(cap, base * (2 ** attempt)) + random.random()
            time.sleep(delay)
            continue
        r.raise_for_status()
    raise RuntimeError("retries exhausted")
```

## TypeScript

```typescript
const RETRYABLE = new Set([429, 500, 502, 503, 504]);

async function postWithRetry(payload: unknown, maxRetries = 6): Promise<any> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const r = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.XAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (r.ok) return r.json();
    if (RETRYABLE.has(r.status)) {
      const ra = r.headers.get("Retry-After");
      const delay = ra ? Number(ra) * 1000 : Math.min(30000, 500 * 2 ** attempt) + Math.random() * 1000;
      await new Promise((res) => setTimeout(res, delay));
      continue;
    }
    throw new Error(`xAI ${r.status}: ${await r.text()}`);
  }
  throw new Error("retries exhausted");
}
```

## Proactive throttling (client-side limiter)

Don't wait for 429 — keep concurrency below your limits.

```python
import threading, time

class RateLimiter:
    """Simple token-bucket for requests-per-minute."""
    def __init__(self, rpm):
        self.capacity = rpm
        self.tokens = rpm
        self.lock = threading.Lock()
        self.refill_per_sec = rpm / 60.0
        self.last = time.monotonic()

    def acquire(self):
        while True:
            with self.lock:
                now = time.monotonic()
                self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.refill_per_sec)
                self.last = now
                if self.tokens >= 1:
                    self.tokens -= 1
                    return
            time.sleep(0.05)

limiter = RateLimiter(rpm=1500)  # stay under your tier's RPM
```

Also bound concurrency with a semaphore and respect **TPM** by estimating tokens (via [tokenize](../02-api-reference/06-tokenize-text.md)) before sending bursts.

## SDK built-in retries

The OpenAI SDK retries some failures automatically. Configure it:

```python
from openai import OpenAI
import os

client = OpenAI(
    api_key=os.environ["XAI_API_KEY"],
    base_url="https://api.x.ai/v1",
    max_retries=4,
    timeout=60,
)
```

## Best practices

- **Always set timeouts.** A hung request blocks a worker.
- **Cap total retries** and total wall-clock to avoid amplifying outages.
- **Add jitter** to prevent thundering-herd retries.
- **Queue** bursty/background work instead of firing it all at once.
- **Monitor 429 rates**; rising 429s mean you should throttle harder or upgrade tier.

## Related

- [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md)
- [Reliability & fallback](03-reliability-and-fallback.md)
- [Cost control](01-cost-control.md)
