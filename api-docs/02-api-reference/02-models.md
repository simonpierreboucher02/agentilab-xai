# Models Endpoints

> Three endpoints to discover available Grok models and their pricing/capabilities: `/v1/models`, `/v1/language-models`, and `/v1/image-generation-models`.

## `GET /v1/models`

Simple list of all models with per-token prices (as integer "ticks").

```bash
curl https://api.x.ai/v1/models \
  -H "Authorization: Bearer $XAI_API_KEY"
```

```json
{
  "data": [
    {
      "id": "grok-4.3",
      "created": 1730000000,
      "object": "model",
      "owned_by": "xai",
      "prompt_text_token_price": 12500,
      "cached_prompt_text_token_price": 2000,
      "prompt_image_token_price": 12500,
      "completion_text_token_price": 25000,
      "long_context_threshold": 200000
    }
  ],
  "object": "list"
}
```

| Field | Meaning |
|-------|---------|
| `id` | Model name to pass as `model`. |
| `owned_by` | Always `xai`. |
| `prompt_text_token_price` | Input text price per token (ticks). |
| `cached_prompt_text_token_price` | Cached input price per token. |
| `prompt_image_token_price` | Input image price per token. |
| `completion_text_token_price` | Output text price per token. |
| `long_context_threshold` | Token count above which long-context pricing applies. |

> **Note:** Ticks are integers on a "ten-thousandths of a cent per token" style scale (e.g. `12500` ⇒ ~$1.25/M). See [Models & pricing](../00-overview/04-models-and-pricing.md).

## `GET /v1/language-models`

Richer metadata for text/chat models: modalities, version, aliases, and search price.

```bash
curl https://api.x.ai/v1/language-models \
  -H "Authorization: Bearer $XAI_API_KEY"
```

```json
{
  "models": [
    {
      "id": "grok-4.3",
      "fingerprint": "...",
      "created": 1730000000,
      "object": "model",
      "owned_by": "xai",
      "version": "...",
      "input_modalities": ["text", "image"],
      "output_modalities": ["text"],
      "prompt_text_token_price": 12500,
      "cached_prompt_text_token_price": 2000,
      "completion_text_token_price": 25000,
      "search_price": 25000000,
      "aliases": ["grok-4.3-latest"]
    }
  ]
}
```

| Field | Meaning |
|-------|---------|
| `input_modalities` | e.g. `["text","image"]`. |
| `output_modalities` | e.g. `["text"]`. |
| `version` | Internal model version. |
| `search_price` | Price per search/source for Agent Tools. |
| `aliases` | Alternative names (e.g. `*-latest`) that resolve to this model. |

> **Note:** Use `aliases` to understand which friendly name (e.g. `grok-4.20-non-reasoning-latest`) maps to which dated build. Pin dated builds in production for stability.

## `GET /v1/image-generation-models`

Metadata for Grok Imagine image models.

```bash
curl https://api.x.ai/v1/image-generation-models \
  -H "Authorization: Bearer $XAI_API_KEY"
```

```json
{
  "models": [
    {
      "id": "grok-imagine-image",
      "fingerprint": "...",
      "max_prompt_length": 1024,
      "created": 1730000000,
      "object": "model",
      "owned_by": "xai",
      "version": "...",
      "input_modalities": ["text"],
      "output_modalities": ["image"],
      "image_price": 70000000,
      "aliases": ["grok-imagine-image-latest"]
    }
  ]
}
```

| Field | Meaning |
|-------|---------|
| `max_prompt_length` | Max prompt characters. |
| `image_price` | Price per generated image (ticks). |
| `output_modalities` | `["image"]`. |

## Listing model IDs in code

### Python (OpenAI SDK)

```python
from openai import OpenAI
import os

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")
for m in client.models.list().data:
    print(m.id)
```

### JavaScript (fetch)

```javascript
const r = await fetch("https://api.x.ai/v1/models", {
  headers: { Authorization: `Bearer ${process.env.XAI_API_KEY}` },
});
const { data } = await r.json();
data.forEach((m) => console.log(m.id));
```

## Best practices

- **Verify before hard-coding.** Names change; query `/v1/models` at deploy time or cache the list.
- **Prefer dated builds** in production; use `*-latest` aliases only when you want automatic upgrades.
- **Read prices from the API** to keep a cost dashboard accurate as pricing changes.

## Related

- [Models & pricing](../00-overview/04-models-and-pricing.md)
- [Popular models](../07-reference/04-popular-models.md)
- [Image generation](05-image-generation.md)
