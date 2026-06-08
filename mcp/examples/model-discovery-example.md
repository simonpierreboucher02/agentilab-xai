# Example — Model Discovery

Use `xai_models` to browse the catalog, compare pricing, and confirm modalities before calling `xai_chat` or `xai_image`.

---

## Goal

Find a model that fits the task — right modalities, acceptable price — instead of guessing an id.

## Step 1 — List the language models

```json
{ "name": "xai_models", "arguments": { "detail": "language" } }
```

**Output (illustrative excerpt):**

```json
{
  "data": [
    {
      "id": "grok-4.3",
      "input_modalities": ["text"],
      "output_modalities": ["text"],
      "aliases": ["grok-4"],
      "prompt_text_token_price": 1.25,
      "completion_text_token_price": 2.50
    }
  ]
}
```

**How to read it:**

- `input_modalities` / `output_modalities` — confirm text vs. image support.
- `*_token_price` — price per million tokens (input vs. output).
- `aliases` — alternative ids that resolve to this model.

## Step 2 — List the image generation models

```json
{ "name": "xai_models", "arguments": { "detail": "image" } }
```

```json
{
  "data": [
    { "id": "grok-imagine-image", "image_price": 0.02 },
    { "id": "grok-imagine-image-quality", "image_price": 0.05 }
  ]
}
```

## Step 3 — Basic catalog

```json
{ "name": "xai_models", "arguments": { "detail": "basic" } }
```

`detail: "basic"` (the default) hits `GET /models` and returns the combined model list.

## Step 4 — Use a confirmed id

```json
{
  "name": "xai_chat",
  "arguments": {
    "model": "grok-4.3",
    "prompt": "Hello!",
    "max_tokens": 50
  }
}
```

## Edge cases

- **Stale ids** — the catalog changes; discover live rather than hardcoding.
- **Modality mismatch** — don't send an image to a text-only model; check `input_modalities` first.
- **Aliases** — `grok-4` may alias to a specific `grok-4.x`; prefer the canonical id for reproducibility.

See [Agent Usage](../docs/06-agent-usage.md).
