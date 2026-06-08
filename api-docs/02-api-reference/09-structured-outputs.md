# Structured Outputs

> Force Grok to return valid, typed JSON with `response_format` — either a strict JSON Schema or a free-form JSON object. OpenAI-compatible.

## Why

Free-text answers are hard to parse. Structured outputs guarantee the model returns JSON that conforms to a schema you specify, so you can deserialize directly into your types.

## Two modes

| Mode | `response_format.type` | Guarantee |
|------|------------------------|-----------|
| **JSON Schema** | `json_schema` | Output validates against your schema. |
| **JSON object** | `json_object` | Output is valid JSON (no schema enforcement). |

## JSON Schema mode

```json
"response_format": {
  "type": "json_schema",
  "json_schema": {
    "name": "person",
    "strict": true,
    "schema": {
      "type": "object",
      "properties": {
        "name": {"type": "string"},
        "age": {"type": "integer"},
        "email": {"type": "string"}
      },
      "required": ["name", "age", "email"],
      "additionalProperties": false
    }
  }
}
```

### Python (OpenAI SDK)

```python
from openai import OpenAI
import os, json

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

schema = {
    "type": "object",
    "properties": {
        "name": {"type": "string"},
        "age": {"type": "integer"},
        "email": {"type": "string"},
    },
    "required": ["name", "age", "email"],
    "additionalProperties": False,
}

resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[
        {"role": "system", "content": "Extract the person's details as JSON."},
        {"role": "user", "content": "Jane Doe is 31 and can be reached at jane@example.com."},
    ],
    response_format={
        "type": "json_schema",
        "json_schema": {"name": "person", "strict": True, "schema": schema},
    },
)

person = json.loads(resp.choices[0].message.content)
print(person["name"], person["age"], person["email"])
```

## JSON object mode

Looser — guarantees valid JSON but not a specific shape. Describe the desired shape in the prompt.

```python
resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[
        {"role": "system", "content": "Respond ONLY with a JSON object: {\"sentiment\": \"...\", \"score\": 0..1}."},
        {"role": "user", "content": "I absolutely love this product!"},
    ],
    response_format={"type": "json_object"},
)
print(resp.choices[0].message.content)
```

## cURL (JSON Schema)

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [
      {"role": "user", "content": "Extract: Bob, 40, bob@x.com"}
    ],
    "response_format": {
      "type": "json_schema",
      "json_schema": {
        "name": "person",
        "strict": true,
        "schema": {
          "type": "object",
          "properties": {
            "name": {"type": "string"},
            "age": {"type": "integer"},
            "email": {"type": "string"}
          },
          "required": ["name", "age", "email"],
          "additionalProperties": false
        }
      }
    }
  }'
```

## Pydantic helper (Python)

```python
from pydantic import BaseModel
from openai import OpenAI
import os

class Person(BaseModel):
    name: str
    age: int
    email: str

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[{"role": "user", "content": "Sam, 27, sam@example.com"}],
    response_format={
        "type": "json_schema",
        "json_schema": {"name": "person", "strict": True, "schema": Person.model_json_schema()},
    },
)
person = Person.model_validate_json(resp.choices[0].message.content)
print(person)
```

## Best practices

- **Set `strict: true`** and `additionalProperties: false` for tight schemas.
- **Keep schemas flat** where possible; deeply nested schemas are harder for the model.
- **Still validate** the parsed result in your code — defense in depth.
- **Lower `temperature`** (e.g. 0–0.3) for deterministic extraction.
- **Don't combine** with conflicting instructions ("answer in prose") that fight the JSON requirement.

## Related

- [Structured extraction recipe](../06-recipes/05-structured-extraction.md)
- [Tool use & function calling](08-tool-use-and-function-calling.md)
- [Chat completions](01-chat-completions.md)
