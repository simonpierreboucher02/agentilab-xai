# Recipe: Vision / Image Understanding

> Analyze an image with Grok — from a URL or a local file — and extract structured data from it.

## Goal

Send an image to `grok-4.3`, describe it, then extract typed JSON fields from it.

## Describe an image (URL)

```python
import os
from openai import OpenAI

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "Describe this image in two sentences."},
            {"type": "image_url", "image_url": {"url": "https://example.com/street.jpg"}},
        ],
    }],
)
print(resp.choices[0].message.content)
```

## Describe a local image (base64)

```python
import base64, os
from openai import OpenAI

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

def encode(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode()

b64 = encode("receipt.jpg")
resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "What store is this receipt from, and what is the total?"},
            {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
        ],
    }],
)
print(resp.choices[0].message.content)
```

## Extract structured data from an image (vision + JSON Schema)

```python
import base64, json, os
from openai import OpenAI

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

schema = {
    "type": "object",
    "properties": {
        "merchant": {"type": "string"},
        "date": {"type": "string"},
        "total": {"type": "number"},
        "currency": {"type": "string"},
        "items": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["merchant", "total", "currency"],
    "additionalProperties": False,
}

with open("receipt.jpg", "rb") as f:
    b64 = base64.b64encode(f.read()).decode()

resp = client.chat.completions.create(
    model="grok-4.3",
    temperature=0,
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "Extract the receipt details as JSON."},
            {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
        ],
    }],
    response_format={"type": "json_schema",
                     "json_schema": {"name": "receipt", "strict": True, "schema": schema}},
)
print(json.loads(resp.choices[0].message.content))
```

## Compare two images

```python
resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "What changed between these two UI screenshots?"},
            {"type": "image_url", "image_url": {"url": "https://example.com/v1.png"}},
            {"type": "image_url", "image_url": {"url": "https://example.com/v2.png"}},
        ],
    }],
)
print(resp.choices[0].message.content)
```

## Tips

- Verify the model lists `"image"` in `input_modalities` (`/v1/language-models`).
- Downscale large local images before base64-encoding to save input tokens (billed via `prompt_image_token_price`).
- Combine with [structured outputs](../02-api-reference/09-structured-outputs.md) for clean extraction.
- Use `temperature=0` for deterministic extraction.

## Related

- [Vision & multimodal](../02-api-reference/11-vision-and-multimodal.md)
- [Structured extraction recipe](05-structured-extraction.md)
- [Image generation recipe](04-image-generation.md)
