# Example — Image Generation with Grok Imagine

Use `xai_image` to generate images from a text prompt.

---

## Goal

Generate an illustration with Grok Imagine and get back a URL.

## Step 1 — (optional) confirm the image model

```json
{ "name": "xai_models", "arguments": { "detail": "image" } }
```

**Output (excerpt):**

```json
{
  "data": [
    { "id": "grok-imagine-image", "image_price": 0.02 },
    { "id": "grok-imagine-image-quality", "image_price": 0.05 }
  ]
}
```

- `grok-imagine-image` — fast, cheaper.
- `grok-imagine-image-quality` — higher quality, higher per-image price.

## Step 2 — generate (URL response)

```json
{
  "name": "xai_image",
  "arguments": {
    "prompt": "a watercolor fox reading a book under a maple tree, soft morning light",
    "model": "grok-imagine-image",
    "n": 1,
    "response_format": "url"
  }
}
```

**Output:**

```json
{ "data": [ { "url": "https://.../image-0.png" } ] }
```

## Step 3 — base64 variant

For inline handling, request base64 instead of a URL:

```json
{
  "name": "xai_image",
  "arguments": {
    "prompt": "isometric cozy home office, plants, warm light",
    "model": "grok-imagine-image-quality",
    "response_format": "b64_json"
  }
}
```

**Output:**

```json
{ "data": [ { "b64_json": "iVBORw0KGgoAAAANS..." } ] }
```

## Tips

- **Be specific** in the prompt (subject, style, lighting, composition) for better results.
- **Default to `grok-imagine-image`**; switch to `-quality` only when the result matters more than cost.
- Set `n` to generate multiple candidates in one call.
- The image ACL must be granted on your key — a `403` means it isn't (check with `xai_key`).

See [Tools Reference](../docs/03-tools-reference.md).
