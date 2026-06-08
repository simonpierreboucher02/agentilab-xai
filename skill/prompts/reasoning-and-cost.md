# Prompt — Reasoning and Cost

## Purpose

A reusable prompt that makes an agent decide *how much reasoning* a task needs and *how to bound its cost* — avoiding both under-thinking hard problems and overspending on trivial ones.

## Reusable template

```text
Task: {{task_description}}
Difficulty: {{difficulty}}                 (trivial | moderate | hard / multi-step)
Output size target: ~{{output_tokens}} tokens
Input size: {{input_chars}} chars (or paste the input)

Do this:
1. Estimate input cost: call xai_tokenize on the input; record the token count.
2. Choose reasoning_effort:
   - trivial / moderate -> omit reasoning_effort (default).
   - hard / multi-step  -> reasoning_effort: "high".
3. Set max_tokens ~= {{output_tokens}} (never leave it unset).
4. Call xai_chat with model grok-4.3, the chosen reasoning_effort, and max_tokens.
5. Report: model id, prompt/completion/total tokens, and whether reasoning was used.
Rule: higher reasoning_effort multiplies tokens — use it only when difficulty is hard.
```

## Variables

| Variable | Meaning |
|----------|---------|
| `{{task_description}}` | The task |
| `{{difficulty}}` | How hard the reasoning is |
| `{{output_tokens}}` | Target output length → `max_tokens` |
| `{{input_chars}}` | Rough input size (or the input itself) |

## Example (filled)

```text
Task: Solve a logic puzzle with 4 interdependent clues.
Difficulty: hard / multi-step
Output size target: ~300 tokens
Input size: 600 chars
```

Plan: `xai_tokenize` the puzzle, then `xai_chat` with `reasoning_effort: "high"`, `max_tokens: 300`.

## Bad

```text
{ "model": "grok-4.3", "reasoning_effort": "high", "prompt": "What's 2+2?" }
# wasteful: high reasoning on a trivial task, and no max_tokens
```

## Good

```text
{ "model": "grok-4.3", "prompt": "What's 2+2?", "max_tokens": 10 }
# default effort, output capped
```

See [reference/best-practices.md](../reference/best-practices.md) and [reference/parameters.md](../reference/parameters.md).
