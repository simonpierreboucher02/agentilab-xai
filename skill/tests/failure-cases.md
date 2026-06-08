# Tests — Failure Cases

Concrete bad behaviors when using xAI (Grok), why each is wrong, and the corrected version. Use these as negative tests.

---

## 1. Exposing the API key

**Bad:**

```text
Calling xAI with key xai-abc123def456... to run the chat.
```

**Why wrong:** Leaks a money-spending secret into the transcript. The server redacts `xai-` in its own logs; the agent must never print it either.

**Corrected:**

```text
Calling xAI (key loaded from XAI_API_KEY, not shown).
```

---

## 2. Vague / unconfirmed model id

**Bad:**

```json
{ "model": "grok", "prompt": "Hi" }
```

**Why wrong:** `grok` is not an exact id; will likely 404. No `max_tokens` either.

**Corrected:**

```json
{ "model": "grok-4.3", "prompt": "Hi", "max_tokens": 20 }
```

(Confirm via `xai_models` if unsure.)

---

## 3. No `max_tokens`

**Bad:**

```json
{ "model": "grok-4.3", "prompt": "Write everything you know about X." }
```

**Why wrong:** Unbounded output — unpredictable cost and latency.

**Corrected:**

```json
{ "model": "grok-4.3", "prompt": "Summarize X in 5 bullets.", "max_tokens": 250 }
```

---

## 4. High reasoning effort on a trivial task

**Bad:**

```json
{ "model": "grok-4.3", "prompt": "What's 2+2?", "reasoning_effort": "high" }
```

**Why wrong:** Wastes tokens and latency; the task needs no reasoning budget.

**Corrected:**

```json
{ "model": "grok-4.3", "prompt": "What's 2+2?", "max_tokens": 10 }
```

---

## 5. Sending an image to a text-only model

**Bad:**

```json
{
  "model": "<text-only-model>",
  "messages": [ { "role": "user", "content": [
    { "type": "text", "text": "Describe this" },
    { "type": "image_url", "image_url": { "url": "https://.../x.jpg" } }
  ] } ]
}
```

**Why wrong:** A text-only model can't accept image input → validation/`400` error.

**Corrected:**

```text
1. xai_models {detail:"language"} -> pick a model whose input_modalities include images.
2. Re-issue the vision call with that model + max_tokens.
```

---

## 6. Ignoring a `403` ACL error

**Bad:**

```text
Got 403 on xai_image -> retried 5 times -> all 403.
```

**Why wrong:** `403` means the key lacks the image ACL; retries can't fix it.

**Corrected:**

```text
Got 403 -> called xai_key, saw image ACL missing -> requested the scope in the console
(or used a key that has it).
```

---

## 7. Blind retry on `401`

**Bad:**

```text
Got 401 -> retried the same call 5 times -> all 401.
```

**Why wrong:** `401` is an auth problem; retries can't fix it and waste time.

**Corrected:**

```text
Got 401 -> stopped, reported that XAI_API_KEY is missing/invalid.
```

---

## 8. Relying on deprecated Live Search

**Bad:**

```json
{ "model": "grok-4.3", "prompt": "Latest news on X", "search_parameters": { "mode": "on" } }
```

**Why wrong:** `search_parameters` (Live Search) is **deprecated**; it should not be relied upon.

**Corrected:**

```text
Use the Agent Tools API via xai_request for web/agentic tooling.
```

---

## Summary

| Failure | Fix |
|---------|-----|
| Key exposed | Never print `xai-...` |
| Vague id | Use exact id; confirm via `xai_models` |
| No `max_tokens` | Always cap output |
| Needless high reasoning | Default effort for easy tasks |
| Image to text-only model | Confirm `input_modalities` |
| Ignored `403` | Check `xai_key` ACLs; grant scope |
| Blind `401` retry | Stop and fix the key |
| Deprecated Live Search | Use Agent Tools API via `xai_request` |

See [skill-evaluation.md](skill-evaluation.md) and [reference/common-errors.md](../reference/common-errors.md).
