# Authentication

> How to authenticate every xAI API call — header format, examples in four languages, and common pitfalls.

## The one rule

Send your API key as a **bearer token** in the `Authorization` header:

```
Authorization: Bearer xai-...your-key...
```

That's it. There is no query-param, basic-auth, or cookie alternative.

## cURL

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"grok-4.3","messages":[{"role":"user","content":"Hi"}]}'
```

## Python — requests

```python
import os, requests

resp = requests.post(
    "https://api.x.ai/v1/chat/completions",
    headers={
        "Authorization": f"Bearer {os.environ['XAI_API_KEY']}",
        "Content-Type": "application/json",
    },
    json={"model": "grok-4.3", "messages": [{"role": "user", "content": "Hi"}]},
)
print(resp.json())
```

## Python — OpenAI SDK

The SDK reads the key from the `api_key` argument; the header is set for you.

```python
from openai import OpenAI
import os

client = OpenAI(
    api_key=os.environ["XAI_API_KEY"],
    base_url="https://api.x.ai/v1",
)
```

## JavaScript — fetch

```javascript
const resp = await fetch("https://api.x.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.XAI_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "grok-4.3",
    messages: [{ role: "user", content: "Hi" }],
  }),
});
console.log(await resp.json());
```

## TypeScript — OpenAI SDK

```typescript
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: "https://api.x.ai/v1",
});
```

## Anthropic SDK base URL

For the Anthropic Messages dialect, set the base URL to `https://api.x.ai` (no `/v1`); the SDK appends `/v1/messages`:

```python
from anthropic import Anthropic
import os

client = Anthropic(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai")
```

## Verifying auth

```bash
curl https://api.x.ai/v1/api-key -H "Authorization: Bearer $XAI_API_KEY"
```

Returns redacted key metadata if valid. See [API key info](../02-api-reference/07-api-key-info.md).

## Auth errors

| Status | Cause | Fix |
|--------|-------|-----|
| `401` | Missing/invalid/typo'd key | Check the header and key value. |
| `403` | Key blocked, disabled, or lacks ACL | Check `GET /v1/api-key`; create a new key. |

```json
{ "error": "invalid api key" }
```

## Pitfalls checklist

- ✅ Key starts with `xai-`.
- ✅ The word `Bearer` precedes the key, separated by one space.
- ✅ No surrounding quotes/whitespace leaked into the header value.
- ✅ Using the correct base URL (`/v1` for OpenAI dialect; bare host for Anthropic SDK).
- ❌ Never put the key in a URL or client-side bundle.

## Next steps

- [Your first request](03-first-request.md)
- [Environment variables](04-environment-variables.md)
- [Security & keys](../05-production-patterns/04-security-and-keys.md)
