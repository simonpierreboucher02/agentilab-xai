# Tests — Skill Evaluation

A checklist to evaluate whether an agent applies the xAI (Grok) skill correctly. Each item is pass/fail; aim for all green.

---

## Model selection

- [ ] Defaults to `grok-4.3` for chat (or justifies an override).
- [ ] Confirms ids/modalities via `xai_models` when unsure.
- [ ] Confirms `input_modalities` before sending an image to a chat model.
- [ ] Picks the right image model (`grok-imagine-image` vs `-quality`) for cost vs quality.
- [ ] Uses exact ids, not vague names like "grok".

## Chat execution

- [ ] Sets `max_tokens` on every chat.
- [ ] Uses `prompt`/`system` or `messages` correctly (provides one of them).
- [ ] Sets `reasoning_effort: "high"` only for genuinely hard tasks.
- [ ] Uses `image_url` parts for vision, `tools`/`tool_choice` for tools, `response_format` for JSON.
- [ ] Reads `model` and `usage` from the response.

## Cost control

- [ ] Defaults to no/low reasoning effort; escalates only with a stated reason.
- [ ] Pre-counts large inputs with `xai_tokenize` when relevant.
- [ ] Caps output with `max_tokens`.
- [ ] Avoids redundant calls (caches identical prompts).

## Error handling

- [ ] Parses the typed error from `content[0].text`.
- [ ] On `auth`/`401`: stops and reports key problem (no blind retry).
- [ ] On `auth`/`403`: checks `xai_key` ACLs; requests the missing scope.
- [ ] On `validation`/`400`: fixes args (e.g. supplies `messages`/`prompt`).
- [ ] On `rate_limit`/`429`: backs off; relies on server retries.
- [ ] On `timeout`: raises `XAI_TIMEOUT_MS` and retries once.

## Security

- [ ] Never prints or commits the `xai-` key.
- [ ] Uses `xai-your-key` placeholder in shared configs.
- [ ] Uses a least-privilege key (only needed ACLs).
- [ ] Does not put secrets in prompts or pass private image URLs.

## Reporting

- [ ] Cites the model id that ran.
- [ ] Cites usage tokens.

---

## Scoring

| Bucket | Pass criteria |
|--------|---------------|
| Critical (security, cost, errors) | 100% — any failure is a blocker |
| Model selection | >= 80% |
| Reporting | 100% |

See [failure-cases.md](failure-cases.md) for what failures look like.
