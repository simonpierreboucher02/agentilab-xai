# Recipe — Simple Chat

## Goal

Run a reliable, cost-bounded chat with Grok and cite the result.

## When

Any text generation, Q&A, summarization, or drafting task.

## Steps

1. Decide the model — default `grok-4.3`.
2. Build the request — use `prompt` (+ optional `system`) for one-shots, or `messages` for multi-turn.
3. **Set `max_tokens`** to bound output cost.
4. Call `xai_chat`.
5. Read `model` and `usage` from the response; cite them.

## Example (prompt shorthand)

```json
{
  "name": "xai_chat",
  "arguments": {
    "prompt": "Write release notes for v1.2: added dark mode, fixed login bug.",
    "system": "You write concise changelogs.",
    "max_tokens": 200,
    "temperature": 0.3
  }
}
```

## Example (multi-turn messages)

```json
{
  "name": "xai_chat",
  "arguments": {
    "model": "grok-4.3",
    "messages": [
      { "role": "system", "content": "You are a helpful assistant." },
      { "role": "user", "content": "What is MCP?" },
      { "role": "assistant", "content": "A protocol for connecting AI apps to tools." },
      { "role": "user", "content": "Give one concrete example." }
    ],
    "max_tokens": 150
  }
}
```

## Output

```json
{
  "id": "chatcmpl-1a2b",
  "model": "grok-4.3",
  "choices": [
    { "index": 0, "message": { "role": "assistant", "content": "..." }, "finish_reason": "stop" }
  ],
  "usage": { "prompt_tokens": 40, "completion_tokens": 60, "total_tokens": 100 }
}
```

## Cite

Report: *"Generated with `grok-4.3` (100 total tokens)."*

## Edge cases

- **Hit `max_tokens`** (`finish_reason: "length"`) → raise `max_tokens` and retry if the answer was cut off.
- **`401`** → fix `XAI_API_KEY`; don't retry blindly.
- **`429`** → server retries with backoff; slow down if it persists.

See [reference/parameters.md](../reference/parameters.md) and [reference/common-errors.md](../reference/common-errors.md).
