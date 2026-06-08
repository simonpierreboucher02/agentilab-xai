# Recipe: Structured Extraction

> Turn unstructured text into validated, typed JSON using `response_format` JSON Schema — a complete extraction pipeline.

## Goal

Extract structured fields (with nested objects and arrays) from free text, validate against a schema, and deserialize into typed objects.

## Python with Pydantic

```python
import os, json
from pydantic import BaseModel
from openai import OpenAI

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

class Address(BaseModel):
    city: str
    country: str

class Contact(BaseModel):
    name: str
    role: str
    email: str | None = None
    address: Address

TEXT = """
Maria Gomez is the Head of Engineering at Acme Corp, based in Madrid, Spain.
You can reach her at maria.gomez@acme.example.
"""

resp = client.chat.completions.create(
    model="grok-4.3",
    temperature=0,
    messages=[
        {"role": "system", "content": "Extract the contact as JSON matching the schema."},
        {"role": "user", "content": TEXT},
    ],
    response_format={
        "type": "json_schema",
        "json_schema": {"name": "contact", "strict": True, "schema": Contact.model_json_schema()},
    },
)

contact = Contact.model_validate_json(resp.choices[0].message.content)
print(contact)
```

## Plain JSON Schema (no Pydantic)

```python
schema = {
    "type": "object",
    "properties": {
        "title": {"type": "string"},
        "tags": {"type": "array", "items": {"type": "string"}},
        "priority": {"type": "string", "enum": ["low", "medium", "high"]},
        "due_date": {"type": ["string", "null"]},
    },
    "required": ["title", "tags", "priority"],
    "additionalProperties": False,
}

resp = client.chat.completions.create(
    model="grok-4.3",
    temperature=0,
    messages=[
        {"role": "system", "content": "Extract a task object as JSON."},
        {"role": "user", "content": "URGENT: Ship the billing fix by Friday. #backend #payments"},
    ],
    response_format={"type": "json_schema", "json_schema": {"name": "task", "strict": True, "schema": schema}},
)
print(json.loads(resp.choices[0].message.content))
```

## Batch extraction

```python
def extract(text, schema, name):
    resp = client.chat.completions.create(
        model="grok-4.3",
        temperature=0,
        messages=[
            {"role": "system", "content": f"Extract a {name} as JSON matching the schema."},
            {"role": "user", "content": text},
        ],
        response_format={"type": "json_schema",
                         "json_schema": {"name": name, "strict": True, "schema": schema}},
    )
    return json.loads(resp.choices[0].message.content)

reviews = ["Loved it, 5 stars!", "Terrible, would not buy again."]
sentiment_schema = {
    "type": "object",
    "properties": {"sentiment": {"type": "string", "enum": ["positive", "negative", "neutral"]},
                   "confidence": {"type": "number"}},
    "required": ["sentiment", "confidence"],
    "additionalProperties": False,
}
for r in reviews:
    print(extract(r, sentiment_schema, "sentiment"))
```

## TypeScript

```typescript
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.XAI_API_KEY, baseURL: "https://api.x.ai/v1" });

interface Product { name: string; price: number; in_stock: boolean; }

const resp = await client.chat.completions.create({
  model: "grok-4.3",
  temperature: 0,
  messages: [{ role: "user", content: "The Widget Pro costs $49.99 and is currently in stock." }],
  response_format: {
    type: "json_schema",
    json_schema: {
      name: "product",
      strict: true,
      schema: {
        type: "object",
        properties: {
          name: { type: "string" },
          price: { type: "number" },
          in_stock: { type: "boolean" },
        },
        required: ["name", "price", "in_stock"],
        additionalProperties: false,
      },
    },
  },
});

const product: Product = JSON.parse(resp.choices[0].message.content ?? "{}");
console.log(product);
```

## Best practices

- **`temperature: 0`** for deterministic extraction.
- **`strict: true`** + `additionalProperties: false` to lock the shape.
- **Use `enum`** for categorical fields.
- **Allow `null`** (`"type": ["string", "null"]`) for optional fields instead of omitting them.
- **Validate** the parsed object in code even with strict schemas.
- Combine with [vision](03-vision-image-understanding.md) to extract from images.

## Related

- [Structured outputs](../02-api-reference/09-structured-outputs.md)
- [Vision recipe](03-vision-image-understanding.md)
- [Common parameters](../02-api-reference/14-common-parameters.md)
