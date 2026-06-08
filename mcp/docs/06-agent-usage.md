# 06 — Agent Usage

How an autonomous agent (Claude, Cursor, etc.) should use the xAI MCP server: pick the right model, run a chat or image generation, control cost, and cite its work.

---

## Core loop

1. **Choose** — default to `grok-4.3` for chat. For images, `grok-imagine-image`. Use `xai_models` to confirm ids/modalities when unsure.
2. **Call** — `xai_chat` (text/reasoning/vision/tools), `xai_image` (images), or `xai_tokenize` (token counts).
3. **Verify** — read `usage` from chat responses; check the key/ACLs with `xai_key` if a `403` appears.
4. **Cite** — report the **model id** used and the **usage tokens** consumed.

---

## Decision flow

```mermaid
flowchart TD
    A[Task arrives] --> B{What kind of output?}
    B -- Text / reasoning --> C[xai_chat: model grok-4.3 + max_tokens]
    B -- Image --> D[xai_image: grok-imagine-image]
    B -- Token count --> E[xai_tokenize]
    C --> F{reasoning needed?}
    F -- Yes --> G[set reasoning_effort: high]
    F -- No --> H[default effort]
    G --> I[Read usage tokens]
    H --> I
    D --> I
    I --> J{error?}
    J -- "auth/403" --> K[xai_key: check ACLs]
    J -- "429" --> L[let server retries run / slow down]
    J -- No --> M[Cite model id + tokens]
```

---

## Calling each tool

### `xai_chat` — the workhorse

Use `prompt` for quick one-shots, `messages` for full control:

```json
{
  "name": "xai_chat",
  "arguments": {
    "prompt": "Explain MCP to a backend engineer in 3 bullets.",
    "max_tokens": 200,
    "temperature": 0.3
  }
}
```

- **Always set `max_tokens`** to bound output cost.
- For step-by-step reasoning, set `reasoning_effort` (e.g. `high`) — but only when the task needs it; it costs more tokens.
- For **vision**, pass an `image_url` content part inside a message.
- For **tool calling**, pass `tools` + `tool_choice`; for **structured output**, pass `response_format`.

### `xai_image` — generate pictures

```json
{ "name": "xai_image", "arguments": { "prompt": "isometric office, soft light", "n": 1 } }
```

Use `grok-imagine-image-quality` when the result quality matters more than cost.

### `xai_models` — discover

```json
{ "name": "xai_models", "arguments": { "detail": "language" } }
```

Read `input_modalities` / `output_modalities` to confirm a model supports vision or image output before relying on it.

### `xai_tokenize` — estimate

```json
{ "name": "xai_tokenize", "arguments": { "text": "<your prompt>" } }
```

Use the returned `count` to estimate context usage and cost before a large chat.

### `xai_key` — diagnose

```json
{ "name": "xai_key", "arguments": {} }
```

Call this when you hit a `403` to confirm the key has the right ACLs.

### `xai_request` — anything else

```json
{ "name": "xai_request", "arguments": { "method": "POST", "path": "/responses", "body": { "model": "grok-4.3", "input": "Hi" } } }
```

---

## Choosing a model

| Priority | Strategy |
|----------|----------|
| Default chat | `grok-4.3` — the recommended default |
| Heavy reasoning | `grok-4.3` with `reasoning_effort: "high"`, or a dedicated reasoning variant from `xai_models` |
| Vision | A model whose `input_modalities` include images (confirm via `xai_models`) |
| Image generation | `grok-imagine-image` (fast) or `grok-imagine-image-quality` (better) |

Discover live ids and pricing with `xai_models` rather than hardcoding — the catalog evolves.

---

## Cost discipline

- **Always set `max_tokens`** — it bounds the most variable cost (output).
- **Use `reasoning_effort` deliberately** — higher effort burns more tokens; reserve it for genuinely hard problems.
- **Pre-count** large inputs with `xai_tokenize` to estimate cost.
- **Pick the cheaper image model** (`grok-imagine-image`) unless quality demands the `-quality` variant.

---

## Citing work

When the agent reports an answer, it should cite:

- The **model id** used (e.g. `grok-4.3`).
- The **usage tokens** (`prompt_tokens`, `completion_tokens`, `total_tokens`) from the chat response.

Example citation: *"Generated with `grok-4.3` (53 total tokens)."*

This makes runs auditable and cost-attributable.

---

## Anti-patterns

| Don't | Do |
|-------|----|
| Hardcode a stale model id and hope | Confirm via `xai_models` |
| Omit `max_tokens` | Always cap output |
| Crank `reasoning_effort` for trivial tasks | Use default effort; escalate deliberately |
| Print the `xai-` key | Never expose it; the server redacts, you should too |
| Forget to report which model ran | Cite model id + tokens |

See [Tools Reference](03-tools-reference.md) and [Error Handling](05-error-handling.md).

> Verification needed: confirm model availability and reasoning fields with <https://docs.x.ai>.
