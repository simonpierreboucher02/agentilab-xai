# Recipe — Vision Understanding

## Goal

Have Grok analyze an image — describe it, read text, answer questions about it.

## When

Any task with image input: captioning, OCR-style reading, visual Q&A, chart/diagram interpretation.

## Steps

1. Confirm the model supports image input — `xai_models {detail:"language"}`, check `input_modalities`.
2. Build a `messages` array where the user `content` is an **array** of parts: a `text` part and one or more `image_url` parts.
3. Set `max_tokens`.
4. Call `xai_chat`; read the answer and `usage`.

## Example — describe an image (URL)

```json
{
  "name": "xai_chat",
  "arguments": {
    "model": "grok-4.3",
    "messages": [
      { "role": "user", "content": [
        { "type": "text", "text": "Describe this image and read any visible text." },
        { "type": "image_url", "image_url": { "url": "https://example.com/sign.jpg" } }
      ] }
    ],
    "max_tokens": 250
  }
}
```

## Example — visual Q&A over two images

```json
{
  "name": "xai_chat",
  "arguments": {
    "messages": [
      { "role": "user", "content": [
        { "type": "text", "text": "Which of these two charts shows higher growth? Explain." },
        { "type": "image_url", "image_url": { "url": "https://example.com/chart-a.png" } },
        { "type": "image_url", "image_url": { "url": "https://example.com/chart-b.png" } }
      ] }
    ],
    "max_tokens": 300
  }
}
```

## Output

```json
{
  "model": "grok-4.3",
  "choices": [ { "message": { "role": "assistant", "content": "Chart B shows higher growth..." }, "finish_reason": "stop" } ],
  "usage": { "prompt_tokens": 1200, "completion_tokens": 90, "total_tokens": 1290 }
}
```

> Image inputs consume **prompt tokens** — vision calls can have a large `prompt_tokens`. Keep `max_tokens` tight on the output.

## Edge cases

- **Text-only model** → sending an image yields a validation/`400` error; confirm `input_modalities` first.
- **Private image URLs** → xAI fetches the URL server-side; only pass URLs you're comfortable sharing.
- **Large/high-res images** → higher prompt-token cost; downscale when possible.

See [reference/models.md](../reference/models.md) and [reference/parameters.md](../reference/parameters.md).
