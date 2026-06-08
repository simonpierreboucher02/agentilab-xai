# cURL Examples

> Copy-paste cURL recipes for every common xAI API operation. All use the `$XAI_API_KEY` environment variable.

## Setup

```bash
export XAI_API_KEY="xai-...your-key..."
```

## Basic chat

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [{"role": "user", "content": "Hello, Grok!"}]
  }'
```

## With system prompt + sampling

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [
      {"role": "system", "content": "You are a pirate. Answer in pirate slang."},
      {"role": "user", "content": "Tell me about the weather."}
    ],
    "temperature": 0.9,
    "max_tokens": 150
  }'
```

## Streaming (use -N)

```bash
curl -N https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [{"role": "user", "content": "Count to ten."}],
    "stream": true
  }'
```

## Reasoning effort

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "reasoning_effort": "high",
    "messages": [{"role": "user", "content": "What is 17 * 23 + 9? Show reasoning."}]
  }'
```

## Vision (image URL)

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [{
      "role": "user",
      "content": [
        {"type": "text", "text": "What is in this image?"},
        {"type": "image_url", "image_url": {"url": "https://example.com/cat.jpg"}}
      ]
    }]
  }'
```

## Structured output (JSON Schema)

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [{"role": "user", "content": "Extract: Alice, 29, alice@example.com"}],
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

## Function calling

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [{"role": "user", "content": "Weather in Paris?"}],
    "tools": [{
      "type": "function",
      "function": {
        "name": "get_weather",
        "description": "Get current weather for a city.",
        "parameters": {
          "type": "object",
          "properties": {"city": {"type": "string"}},
          "required": ["city"]
        }
      }
    }]
  }'
```

## Agent Tools (web + X search)

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [{"role": "user", "content": "Latest AI news with citations?"}],
    "tools": [{"type": "web_search"}, {"type": "x_search"}]
  }'
```

## Responses API

```bash
curl https://api.x.ai/v1/responses \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "grok-4.3", "input": "Explain entropy simply.", "max_output_tokens": 300}'
```

## Anthropic Messages

```bash
curl https://api.x.ai/v1/messages \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "max_tokens": 256,
    "system": "You are concise.",
    "messages": [{"role": "user", "content": "Name three primary colors."}]
  }'
```

## Image generation

```bash
curl https://api.x.ai/v1/images/generations \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "grok-imagine-image", "prompt": "A serene mountain lake at sunrise", "n": 1}'
```

## List models

```bash
curl https://api.x.ai/v1/models -H "Authorization: Bearer $XAI_API_KEY"
curl https://api.x.ai/v1/language-models -H "Authorization: Bearer $XAI_API_KEY"
```

## Tokenize text

```bash
curl https://api.x.ai/v1/tokenize-text \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "grok-4.3", "text": "Hello, Grok!"}'
```

## Key info

```bash
curl https://api.x.ai/v1/api-key -H "Authorization: Bearer $XAI_API_KEY"
```

## Tips

- Pipe to `jq` for readable output: `... | jq .`
- Extract just the text: `... | jq -r '.choices[0].message.content'`
- Use `-N` for streaming so output isn't buffered.

## Related

- [Python examples](02-python-examples.md)
- [JavaScript examples](03-javascript-examples.md)
- [All endpoints](../02-api-reference/16-all-endpoints.md)
