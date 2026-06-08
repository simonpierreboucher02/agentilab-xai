# Recipe — Image Generation

## Goal

Generate an image from a text prompt using Grok Imagine.

## When

Illustrations, concept art, mockups, or any generated visual.

## Steps

1. Pick the image model — `grok-imagine-image` (fast/cheap) or `grok-imagine-image-quality` (better). Confirm via `xai_models {detail:"image"}` if unsure.
2. Write a **specific** prompt (subject, style, lighting, composition).
3. Choose `response_format` — `url` (default) or `b64_json`.
4. Call `xai_image`; collect the result(s).

## Example — single image (URL)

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

```json
{ "data": [ { "url": "https://.../image-0.png" } ] }
```

## Example — higher quality, base64

```json
{
  "name": "xai_image",
  "arguments": {
    "prompt": "isometric cozy home office, plants, warm light, clean vector style",
    "model": "grok-imagine-image-quality",
    "response_format": "b64_json"
  }
}
```

```json
{ "data": [ { "b64_json": "iVBORw0KGgoAAAANS..." } ] }
```

## Example — multiple candidates

```json
{
  "name": "xai_image",
  "arguments": { "prompt": "minimalist logo of a paper crane", "n": 3 }
}
```

## Tips

- **Default to `grok-imagine-image`**; switch to `-quality` only when the result matters more than cost.
- **Iterate the prompt** — add or refine style/composition terms rather than re-rolling blindly.
- Use `n` to compare candidates in one call.

## Edge cases

- **`403`** → the key lacks the image ACL; grant it in the console (check with `xai_key`).
- **`400`** → prompt or params malformed; verify `response_format` is `url` or `b64_json`.
- **Slow generation** → raise `XAI_TIMEOUT_MS`.

See [reference/models.md](../reference/models.md) and the MCP [image example](../../mcp/examples/image-generation-example.md).
