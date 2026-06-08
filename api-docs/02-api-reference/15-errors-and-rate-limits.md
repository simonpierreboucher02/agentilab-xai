# Errors & Rate Limits

> Every HTTP status the xAI API returns, the error body shapes, the spend-based rate-limit tiers, and how to retry correctly.

## Error response shapes

Non-2xx responses return a JSON error. Two shapes appear:

```json
{ "error": "human-readable message" }
```

```json
{ "error": { "message": "...", "type": "...", "code": "..." } }
```

> **Note:** Handle both forms defensively — extract `error` if it's a string, otherwise `error.message`.

## HTTP status codes

| Status | Meaning | Typical cause | Retry? |
|--------|---------|---------------|--------|
| `200` | OK | — | — |
| `400` | Bad request / deserialize error | Malformed JSON, invalid params, bad schema | No — fix the request |
| `401` | Unauthorized | Missing/invalid API key | No — fix the key |
| `403` | Forbidden | Blocked/disabled key, ACL, team blocked | No — check `GET /v1/api-key` |
| `404` | Not found | Unknown endpoint or model name | No — verify path/model |
| `422` | Unprocessable | Semantically invalid params | No — fix params |
| `429` | Too many requests | Rate/throughput limit exceeded | **Yes** — backoff |
| `500` | Server error | xAI-side issue | **Yes** — backoff |
| `502/503/504` | Gateway/unavailable/timeout | Transient capacity/network | **Yes** — backoff |

## Common 400 causes

- Missing `model` or `messages`.
- Invalid `response_format` JSON Schema.
- `tool` message without a matching prior `tool_calls`.
- Out-of-range parameter (e.g. `temperature` too high).
- Exceeding the model's context window (reduce input or use a larger-context model).

## Rate-limit tiers

Limits scale with cumulative spend; tiers unlock automatically and **never downgrade**.

| Tier | Cumulative spend | Standard RPM | Standard TPM |
|------|------------------|--------------|--------------|
| T0 | $0 | 1.8K | 10M |
| T1 | $50 | 2.4K | 15M |
| T2 | $250 | 3.6K | 25M |
| T3 | $1,000 | 6K | 45M |
| T4 | $5,000 | 10K | 85M |
| Enterprise | on request | custom | custom |

- **RPM** = requests per minute. **TPM** = tokens per minute.
- **Multi-agent** models have lower limits (e.g. T0 ≈ 450 RPM / 2.5M TPM).
- **Vision/video** models cap at ~60–300 RPM.
- View your team's exact limits on the Rate Limits page in the [xAI Console](https://console.x.ai).

> **Note:** Thresholds and numbers change. Confirm at [docs.x.ai/developers/rate-limits](https://docs.x.ai/developers/rate-limits).

## Handling 429

When you exceed a limit you get `429`. Respect any `Retry-After` header if present; otherwise use exponential backoff with jitter.

### Python — retry with backoff

```python
import os, time, random, requests

def chat_with_retry(payload, max_retries=5):
    url = "https://api.x.ai/v1/chat/completions"
    headers = {"Authorization": f"Bearer {os.environ['XAI_API_KEY']}"}
    for attempt in range(max_retries):
        r = requests.post(url, headers=headers, json=payload)
        if r.status_code == 200:
            return r.json()
        if r.status_code in (429, 500, 502, 503, 504):
            retry_after = r.headers.get("Retry-After")
            delay = float(retry_after) if retry_after else (2 ** attempt) + random.random()
            time.sleep(delay)
            continue
        # Non-retryable
        r.raise_for_status()
    raise RuntimeError("Exhausted retries")
```

### TypeScript — retry with backoff

```typescript
async function chatWithRetry(payload: unknown, maxRetries = 5): Promise<any> {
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
    if ([429, 500, 502, 503, 504].includes(r.status)) {
      const ra = r.headers.get("Retry-After");
      const delay = ra ? Number(ra) * 1000 : 2 ** attempt * 1000 + Math.random() * 1000;
      await new Promise((res) => setTimeout(res, delay));
      continue;
    }
    throw new Error(`xAI error ${r.status}: ${await r.text()}`);
  }
  throw new Error("Exhausted retries");
}
```

## Avoiding rate limits

- **Client-side throttling:** cap concurrent requests below your RPM/TPM.
- **Batch / queue** bursty workloads.
- **Cache** repeated prompts (prompt caching also helps TPM via cheaper input).
- **Upgrade tier** by spending (automatic) or request an increase in the console.

See [Rate limits & retries](../05-production-patterns/02-rate-limits-and-retries.md) for production patterns.

## Related

- [API key info](07-api-key-info.md)
- [Reliability & fallback](../05-production-patterns/03-reliability-and-fallback.md)
- [Troubleshooting](../07-reference/03-troubleshooting.md)
