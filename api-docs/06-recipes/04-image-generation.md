# Recipe: Image Generation

> Generate images with Grok Imagine and save them to disk — URL and base64 variants.

## Goal

Use `grok-imagine-image` to generate an image from a prompt and persist the result.

## Generate and download (URL)

```python
import os, requests
from openai import OpenAI

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

resp = client.images.generate(
    model="grok-imagine-image",
    prompt="A cozy reading nook by a rainy window, warm light, cinematic",
    n=1,
)
url = resp.data[0].url
print("image url:", url)

# Download and save (URLs are temporary)
img = requests.get(url).content
with open("nook.jpg", "wb") as f:
    f.write(img)
print("saved nook.jpg")
```

## Generate as base64 and save

```python
import os, base64, requests

r = requests.post(
    "https://api.x.ai/v1/images/generations",
    headers={"Authorization": f"Bearer {os.environ['XAI_API_KEY']}"},
    json={
        "model": "grok-imagine-image",
        "prompt": "A flat-design rocket logo, vibrant gradient",
        "n": 1,
        "response_format": "b64_json",
    },
).json()

with open("rocket.jpg", "wb") as f:
    f.write(base64.b64decode(r["data"][0]["b64_json"]))
print("saved rocket.jpg; cost ticks:", r["usage"]["cost_in_usd_ticks"])
```

## Generate multiple variations

```python
resp = client.images.generate(
    model="grok-imagine-image",
    prompt="A minimalist coffee shop interior",
    n=4,
)
for i, item in enumerate(resp.data):
    print(f"variation {i}: {item.url}")
```

## Higher quality

```python
resp = client.images.generate(
    model="grok-imagine-image-quality",   # higher-quality variant
    prompt="A photorealistic mountain landscape at golden hour",
    n=1,
)
print(resp.data[0].url)
```

## cURL

```bash
curl https://api.x.ai/v1/images/generations \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "grok-imagine-image", "prompt": "A neon koi fish, dark background", "n": 1}'
```

## JavaScript

```javascript
const r = await fetch("https://api.x.ai/v1/images/generations", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.XAI_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ model: "grok-imagine-image", prompt: "A vintage travel poster of Tokyo", n: 1 }),
});
const data = await r.json();
console.log(data.data[0].url);
```

## Prompting tips

| Element | Example |
|---------|---------|
| Subject | "a red fox" |
| Style | "watercolor", "flat vector", "photorealistic" |
| Lighting | "golden hour", "neon", "soft studio light" |
| Composition | "close-up", "wide shot", "centered" |
| Mood | "serene", "dramatic", "playful" |

Combine: *"A photorealistic close-up of a red fox in golden-hour light, shallow depth of field, serene mood."*

## Notes

- **URLs are temporary** — download promptly.
- **Respect `max_prompt_length`** from `/v1/image-generation-models`.
- **Cost** is per image (`image_price` / `cost_in_usd_ticks`); use the quality model only for hero assets.

## Related

- [Image generation reference](../02-api-reference/05-image-generation.md)
- [Models endpoints](../02-api-reference/02-models.md)
- [Vision recipe](03-vision-image-understanding.md)
