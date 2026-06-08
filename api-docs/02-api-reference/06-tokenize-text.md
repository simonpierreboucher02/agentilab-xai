# Tokenize Text

> `POST /v1/tokenize-text` — see exactly how Grok tokenizes a string. Useful for estimating cost, debugging prompts, and enforcing length limits.

## Endpoint

```
POST https://api.x.ai/v1/tokenize-text
```

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | Model whose tokenizer to use, e.g. `grok-4.3`. |
| `text` | string | ✅ | The text to tokenize. |

## cURL

```bash
curl https://api.x.ai/v1/tokenize-text \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "text": "Hello, Grok!"
  }'
```

## Response body

```json
{
  "token_ids": [
    {"token_id": 9906,  "string_token": "Hello", "token_bytes": [72, 101, 108, 108, 111]},
    {"token_id": 11,    "string_token": ",",      "token_bytes": [44]},
    {"token_id": 220,   "string_token": " ",      "token_bytes": [32]},
    {"token_id": 49991, "string_token": "Grok",   "token_bytes": [71, 114, 111, 107]},
    {"token_id": 0,     "string_token": "!",       "token_bytes": [33]}
  ]
}
```

| Field | Meaning |
|-------|---------|
| `token_ids[]` | One entry per token. |
| `token_id` | Integer ID of the token. |
| `string_token` | Human-readable token string. |
| `token_bytes` | Raw UTF-8 byte values for the token. |

## Counting tokens

The token count is simply `len(token_ids)`:

```python
import os, requests

def count_tokens(text, model="grok-4.3"):
    r = requests.post(
        "https://api.x.ai/v1/tokenize-text",
        headers={"Authorization": f"Bearer {os.environ['XAI_API_KEY']}"},
        json={"model": model, "text": text},
    ).json()
    return len(r["token_ids"])

print(count_tokens("The quick brown fox jumps over the lazy dog."))
```

## Why tokenize?

- **Cost estimation:** Multiply token count by the model's per-token price (from `/v1/models`) before sending. See [Cost & billing](../01-getting-started/05-cost-and-billing.md).
- **Length enforcement:** Trim or chunk inputs to stay within the model's context window.
- **Prompt debugging:** Verify how special characters, code, or non-Latin scripts are split.
- **Chunking for RAG:** Build chunks that respect token (not character) budgets.

## Notes

- Tokenization is model-specific; pass the same `model` you'll generate with.
- This counts **input** tokens for the given text only. Output tokens are unknown until generation.
- For quick local estimates without a network call, a rough rule of thumb is ~4 characters per token for English — but use this endpoint when accuracy matters.

## Related

- [Cost & billing](../01-getting-started/05-cost-and-billing.md)
- [Models endpoints](02-models.md)
- [Common parameters](14-common-parameters.md)
