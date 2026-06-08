# Example — Chat with Grok

Calling `xai_chat` for plain chat, reasoning, and vision.

---

## Goal

Generate a short answer with the default model `grok-4.3`, then show reasoning and vision variants.

## Basic chat (prompt shorthand)

```json
{
  "name": "xai_chat",
  "arguments": {
    "prompt": "In two sentences, what is the Model Context Protocol?",
    "system": "You are a concise technical assistant.",
    "max_tokens": 120,
    "temperature": 0.3
  }
}
```

- `prompt` — a single user message (no need to build a `messages` array).
- `system` — optional system instruction.
- `max_tokens` — caps output cost. **Always set it.**

### Output

```json
{
  "id": "chatcmpl-9a2f",
  "model": "grok-4.3",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "The Model Context Protocol (MCP) is an open standard that lets AI applications connect to external tools and data through a uniform interface. It standardizes how models discover and call capabilities, replacing one-off integrations."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 29, "completion_tokens": 44, "total_tokens": 73 }
}
```

---

## Reasoning variant

Set `reasoning_effort` for hard, multi-step problems. It costs more tokens — use deliberately.

```json
{
  "name": "xai_chat",
  "arguments": {
    "model": "grok-4.3",
    "messages": [
      { "role": "user", "content": "If 3 machines make 3 widgets in 3 minutes, how long for 100 machines to make 100 widgets? Explain." }
    ],
    "reasoning_effort": "high",
    "max_tokens": 400
  }
}
```

---

## Vision variant

Pass an image as an `image_url` content part inside a message.

```json
{
  "name": "xai_chat",
  "arguments": {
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

> Confirm the chosen model supports image input via `xai_models` (`input_modalities` includes images).

---

## Structured output

Force JSON output with `response_format`.

```json
{
  "name": "xai_chat",
  "arguments": {
    "prompt": "Extract name and age from: 'Ada is 36.' Return JSON.",
    "response_format": { "type": "json_object" },
    "max_tokens": 60
  }
}
```

---

## Cite the result

After success, report: model id used (`grok-4.3`) and tokens (`73 total`).

See [Tools Reference](../docs/03-tools-reference.md) and [Agent Usage](../docs/06-agent-usage.md).
