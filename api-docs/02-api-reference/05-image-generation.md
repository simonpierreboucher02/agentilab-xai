# Image Generation

> `POST /v1/images/generations` — generate images with the Grok Imagine models. OpenAI-compatible, returns hosted URLs or base64.

## Endpoint

```
POST https://api.x.ai/v1/images/generations
```

## Models

| Model | Notes |
|-------|-------|
| `grok-imagine-image` | Standard Grok Imagine image model. |
| `grok-imagine-image-quality` | Higher-quality variant. |

Discover them (and `max_prompt_length`, `image_price`) via `GET /v1/image-generation-models` — see [Models endpoints](02-models.md).

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | e.g. `grok-imagine-image`. |
| `prompt` | string | ✅ | Text description of the image. |
| `n` | int | — | Number of images to generate. |
| `response_format` | string | — | `url` (default) or `b64_json`. |

## cURL — URL output

```bash
curl https://api.x.ai/v1/images/generations \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-imagine-image",
    "prompt": "A neon-lit cyberpunk fox on a rainy rooftop, cinematic",
    "n": 1
  }'
```

## Response body

```json
{
  "data": [
    {
      "url": "https://.../generated-image.jpg",
      "mime_type": "image/jpeg"
    }
  ],
  "usage": {
    "cost_in_usd_ticks": 70000000
  }
}
```

| Field | Meaning |
|-------|---------|
| `data[].url` | Hosted image URL (when `response_format` is `url`). |
| `data[].b64_json` | Base64 image bytes (when `response_format` is `b64_json`). |
| `data[].mime_type` | e.g. `image/jpeg`. |
| `usage.cost_in_usd_ticks` | Cost of the generation. |

> **Note:** Hosted URLs are temporary. Download and store images you need to keep.

## Base64 output

```bash
curl https://api.x.ai/v1/images/generations \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-imagine-image",
    "prompt": "An origami crane on a wooden desk",
    "n": 1,
    "response_format": "b64_json"
  }'
```

## Python — requests (save to disk)

```python
import os, requests, base64

r = requests.post(
    "https://api.x.ai/v1/images/generations",
    headers={"Authorization": f"Bearer {os.environ['XAI_API_KEY']}"},
    json={
        "model": "grok-imagine-image",
        "prompt": "A watercolor lighthouse at dawn",
        "n": 1,
        "response_format": "b64_json",
    },
).json()

img_b64 = r["data"][0]["b64_json"]
with open("lighthouse.jpg", "wb") as f:
    f.write(base64.b64decode(img_b64))
print("saved lighthouse.jpg; cost ticks:", r["usage"]["cost_in_usd_ticks"])
```

## Python — OpenAI SDK

```python
from openai import OpenAI
import os

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

resp = client.images.generate(
    model="grok-imagine-image",
    prompt="A minimalist mountain logo, flat vector",
    n=1,
)
print(resp.data[0].url)
```

## JavaScript — fetch

```javascript
const r = await fetch("https://api.x.ai/v1/images/generations", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.XAI_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "grok-imagine-image",
    prompt: "A retro travel poster of Mars colonies",
    n: 1,
  }),
});
const data = await r.json();
console.log(data.data[0].url);
```

## Tips

- **Be specific:** include subject, style, lighting, composition, and mood.
- **Quality vs cost:** use `grok-imagine-image-quality` for hero assets, `grok-imagine-image` for drafts/thumbnails.
- **Prompt length:** respect each model's `max_prompt_length` from `/v1/image-generation-models`.
- **Persist outputs:** download URL results promptly.

## Related

- [Models endpoints](02-models.md)
- [Image generation recipe](../06-recipes/04-image-generation.md)
- [Vision & multimodal](11-vision-and-multimodal.md)
