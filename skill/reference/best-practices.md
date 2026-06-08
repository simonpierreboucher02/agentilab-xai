# Reference — Best Practices

Operating principles for using xAI (Grok) well: model choice, reasoning, cost, and security.

---

## Model choice

- **Default to `grok-4.3`** for chat. Override only with reason.
- **Match modality to task.** Confirm `input_modalities` (vision) and `output_modalities` (image gen) via `xai_models` before relying on them.
- **Discover, don't hardcode.** The catalog and aliases change; use `xai_models` for current ids and prices.
- **Pick the right image model.** `grok-imagine-image` for speed/cost; `grok-imagine-image-quality` when quality matters.

## Reasoning

- **Use `reasoning_effort` deliberately.** Set `high` only for hard, multi-step problems.
- **Default (omit) for trivial/moderate tasks** — higher effort multiplies tokens and latency.
- Pair high reasoning with a sensible `max_tokens` so the final answer is still bounded.

## Cost

- **Always set `max_tokens`.** It bounds the most variable cost.
- **Pre-count inputs** with `xai_tokenize` to estimate prompt-token cost (important for vision/long prompts).
- **Prefer the cheaper image model** unless quality justifies the upgrade.
- **Cache** results; never re-issue identical prompts.
- Remember: successful **retries still bill tokens/images**.

## Reliability

- Let the server handle `429`/`5xx`/timeout/network retries with backoff (`XAI_MAX_RETRIES`).
- Raise `XAI_TIMEOUT_MS` for reasoning-heavy or image calls.
- Don't rely on legacy `search_parameters` (Live Search) — it's **deprecated**; use the Agent Tools API via `xai_request`.

## Security

- **Never expose the `xai-` key** in output, logs, configs, or screenshots. The server redacts it; you must too.
- Use a **least-privilege** key — grant only the ACLs needed (chat, models, images, tokenize). Inspect with `xai_key`.
- Keep secret-bearing config out of version control; use `xai-your-key` in shared files.
- Rotate the key if it may have leaked.
- Avoid `LOG_LEVEL=debug` in shared environments.
- Don't put secrets in prompts/system messages; don't pass private image URLs to vision calls.

## Reporting

- Cite the **model id** that ran and the **usage tokens** (`prompt_tokens`/`completion_tokens`/`total_tokens`).
- Make runs auditable: log model id and tokens per call.

---

## Do / Don't

| Do | Don't |
|----|-------|
| Default to `grok-4.3` | Guess at stale ids |
| Set `max_tokens` | Leave output uncapped |
| Use `reasoning_effort` only when hard | Crank it for trivial tasks |
| Confirm modality before vision/image | Send images to text-only models |
| Use least-privilege keys | Use one all-powerful key everywhere |
| Cite model + tokens | Hide which model ran |
| Keep the key secret | Print or commit `xai-...` |

See [SKILL.md](../SKILL.md) and the recipes folder.
