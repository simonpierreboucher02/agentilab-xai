# xAI (Grok) Skill

This skill teaches an agent how to use the **xAI MCP server** effectively: one `xai-` key and an OpenAI-compatible interface for **Grok** chat, reasoning, vision, image generation, and tokenization.

---

## What's here

| File | Purpose |
|------|---------|
| [SKILL.md](SKILL.md) | The featured playbook — numbered sections, imperative voice |
| [reference/models.md](reference/models.md) | Model ids, modalities, pricing, discovery |
| [reference/endpoints.md](reference/endpoints.md) | The 6 tools + pointer to API docs |
| [reference/parameters.md](reference/parameters.md) | `xai_chat` params incl. `reasoning_effort`, vision, tools, structured output |
| [reference/common-errors.md](reference/common-errors.md) | Typed-error catalog + reactions |
| [reference/best-practices.md](reference/best-practices.md) | Model choice, cost, reasoning, security |
| [recipes/simple-chat.md](recipes/simple-chat.md) | A reliable basic chat |
| [recipes/vision-understanding.md](recipes/vision-understanding.md) | Analyze images with Grok vision |
| [recipes/image-generation.md](recipes/image-generation.md) | Generate images with Grok Imagine |
| [prompts/model-selection.md](prompts/model-selection.md) | Reusable model-selection prompt template |
| [prompts/reasoning-and-cost.md](prompts/reasoning-and-cost.md) | Reusable reasoning/cost-control prompt template |
| [tests/skill-evaluation.md](tests/skill-evaluation.md) | Evaluation checklist |
| [tests/failure-cases.md](tests/failure-cases.md) | Bad behaviors + corrected versions |

## Skill vs. MCP server

- The **MCP server** (`../mcp/`) is the runtime that exposes 6 callable tools.
- This **skill** is the guidance an agent reads to use those tools well.

Use both together. Start with [SKILL.md](SKILL.md).

## Quick start

1. Ensure the xAI MCP server is configured with `XAI_API_KEY` (a `xai-...` key).
2. Default to `grok-4.3` with a `max_tokens` cap; add `reasoning_effort: "high"` only for hard problems.
3. Confirm modalities/ids with `xai_models` when unsure.
4. Cite the model id and usage tokens in every answer.

> Verification needed: confirm details with <https://docs.x.ai>.
