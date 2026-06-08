# Vision & Multimodal

> Grok models accept image inputs (`input_modalities: ["text", "image"]`). Send images via OpenAI-style `image_url` content parts to analyze screenshots, photos, charts, and documents.

## How it works

Set a message's `content` to an **array of parts**, mixing `text` and `image_url`:

```json
{
  "role": "user",
  "content": [
    {"type": "text", "text": "What is in this image?"},
    {"type": "image_url", "image_url": {"url": "https://example.com/photo.jpg"}}
  ]
}
```

Images may be a public **URL** or a **base64 data URL**.

## cURL — image by URL

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [{
      "role": "user",
      "content": [
        {"type": "text", "text": "Describe this image in one sentence."},
        {"type": "image_url", "image_url": {"url": "https://example.com/cat.jpg"}}
      ]
    }]
  }'
```

## Base64 data URL

For local images, encode and embed as a data URL:

```python
from openai import OpenAI
import base64, os

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

with open("chart.png", "rb") as f:
    b64 = base64.b64encode(f.read()).decode()

resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "What trend does this chart show?"},
            {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{b64}"}},
        ],
    }],
)
print(resp.choices[0].message.content)
```

## Multiple images

Add several `image_url` parts in one message to compare or combine:

```json
{
  "role": "user",
  "content": [
    {"type": "text", "text": "What changed between these two screenshots?"},
    {"type": "image_url", "image_url": {"url": "https://example.com/before.png"}},
    {"type": "image_url", "image_url": {"url": "https://example.com/after.png"}}
  ]
}
```

## JavaScript — fetch

```javascript
const r = await fetch("https://api.x.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.XAI_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "grok-4.3",
    messages: [{
      role: "user",
      content: [
        { type: "text", text: "Read the text in this image." },
        { type: "image_url", image_url: { url: "https://example.com/receipt.jpg" } },
      ],
    }],
  }),
});
console.log((await r.json()).choices[0].message.content);
```

## Detail / quality hint

The OpenAI-compatible `detail` field may be supported on `image_url` to trade cost for resolution:

```json
{"type": "image_url", "image_url": {"url": "...", "detail": "high"}}
```

> **Note:** Image tokens are billed via `prompt_image_token_price`. Higher detail and larger images cost more input tokens — downscale where possible.

## Common vision use cases

| Task | Prompt idea |
|------|-------------|
| OCR / text extraction | "Transcribe all text in this image." |
| Chart/graph analysis | "Summarize the trend and key values." |
| UI/screenshot QA | "List the buttons and any error messages." |
| Document understanding | "Extract the invoice number, date, and total as JSON." |
| Object/scene description | "Describe the scene and count the people." |

Combine vision with [Structured outputs](09-structured-outputs.md) to get typed JSON straight from an image.

## Tips

- Prefer URLs for large images to keep request bodies small (when the image is already hosted).
- For local/base64, downscale to a reasonable resolution before encoding.
- Be explicit about the output you want (one sentence, JSON, bullet list).
- Verify the chosen model lists `"image"` in `input_modalities` via [`/v1/language-models`](02-models.md).

## Related

- [Vision recipe](../06-recipes/03-vision-image-understanding.md)
- [Structured outputs](09-structured-outputs.md)
- [Image generation](05-image-generation.md)
