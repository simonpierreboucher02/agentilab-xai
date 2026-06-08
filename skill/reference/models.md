# Reference — Models

How xAI (Grok) model ids work, modalities, pricing, and how to discover them via the API.

---

## Default models

| Use | Default id |
|-----|-----------|
| Chat / reasoning | `grok-4.3` |
| Image generation | `grok-imagine-image` |
| Image generation (higher quality) | `grok-imagine-image-quality` |

The MCP server defaults `xai_chat` to `grok-4.3` and `xai_image` to `grok-imagine-image`. Override per call with the `model` argument.

---

## Model families (illustrative)

> These are illustrative; confirm exact, current ids and prices with `xai_models` and <https://docs.x.ai>.

| Family | Example id | Notes |
|--------|-----------|-------|
| Grok chat | `grok-4.3` | Default, large context (up to ~1M tokens) |
| Grok reasoning | a reasoning variant from `xai_models` | Use with `reasoning_effort` |
| Grok Imagine | `grok-imagine-image` | Text-to-image, lower per-image price |
| Grok Imagine (quality) | `grok-imagine-image-quality` | Higher quality, higher per-image price |

Aliases (e.g. `grok-4`) may resolve to a specific `grok-4.x`. Prefer the canonical id for reproducibility.

---

## Modalities

A model's catalog entry exposes `input_modalities` and `output_modalities`:

- **Text-in / text-out** — standard chat.
- **Image-in / text-out** — vision (pass `image_url` parts in `messages`).
- **Text-in / image-out** — image generation (the Grok Imagine models, via `xai_image`).

> Always confirm `input_modalities` before sending an image to a chat model.

---

## Pricing

Language models are priced **per token** (typically shown per million tokens) split into input (prompt) and output (completion). Image models are priced **per image**.

To estimate a chat's cost:

```text
cost ≈ (prompt_tokens × input_price) + (output_tokens × output_price)
```

Use `xai_tokenize` to get `prompt_tokens` ahead of time, and bound `output_tokens` with `max_tokens`.

---

## Discover models via the API

List the catalog with `xai_models` and the `detail` argument:

```json
{ "name": "xai_models", "arguments": { "detail": "language" } }
```

| `detail` | Endpoint | Returns |
|----------|----------|---------|
| `basic` (default) | `GET /models` | Combined model list |
| `language` | `GET /language-models` | Chat/language models with pricing + modalities |
| `image` | `GET /image-generation-models` | Image generation models with per-image price |

Each entry includes the `id` to pass to `xai_chat`/`xai_image`, modalities, pricing, and aliases.

> The catalog evolves. Discover live rather than hardcoding ids long-term.

---

## Choosing

| Need | Pick |
|------|------|
| General chat | `grok-4.3` |
| Hard, multi-step reasoning | `grok-4.3` + `reasoning_effort: "high"` |
| Image input (vision) | A model whose `input_modalities` include images |
| Fast/cheap image gen | `grok-imagine-image` |
| Best image quality | `grok-imagine-image-quality` |

See [best-practices.md](best-practices.md) and [parameters.md](parameters.md).

> Verification needed: confirm current ids, modalities, and pricing with <https://docs.x.ai>.
