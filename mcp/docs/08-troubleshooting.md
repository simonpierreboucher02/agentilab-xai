# 08 — Troubleshooting

Symptom-by-symptom fixes for the xAI MCP server.

---

## `401` Unauthorized

**Meaning.** Missing or invalid `XAI_API_KEY`.

**Fixes:**

1. Confirm the env var is set in the MCP client's `env` block (or the launch environment).
2. Confirm the value is a valid key (starts with `xai-`) from <https://console.x.ai>.
3. Confirm the key has not been revoked. If unsure, create a fresh key.
4. Restart the MCP client so it picks up the new env.

---

## `403` Forbidden / ACL error

**Meaning.** The key is valid but lacks the **ACL/scope** for the endpoint you called (e.g. image generation, tokenize).

**Fixes:**

1. Call `xai_key` and inspect the `acls` array.
2. In the xAI console, grant the key the missing scope (or use a key that has it).
3. Restart the client if you changed the key.

---

## `404` Model or endpoint not found

**Meaning.** The model id is wrong/stale, or the `xai_request` path doesn't exist.

**Fixes:**

1. List models with `xai_models` (try `detail: "language"` or `detail: "image"`) and use an exact id from the catalog.
2. For `xai_request`, double-check the `path` against <https://docs.x.ai>.
3. Remember default chat model is `grok-4.3`; default image model is `grok-imagine-image`.

---

## `400` Validation error

**Meaning.** Bad arguments — e.g. neither `messages` nor `prompt` supplied to `xai_chat`, or a malformed body.

**Fixes:**

1. For `xai_chat`, provide **either** `messages` **or** `prompt`.
2. Check types (e.g. `max_tokens` is a number, `messages` is an array of `{role, content}`).
3. For vision, ensure image content parts use the `image_url` shape.

---

## `429` Rate limited

**Meaning.** Too many requests in a window.

**Fixes:**

1. The server **auto-retries** with exponential backoff (`XAI_MAX_RETRIES`). Let it run.
2. If it still fails, **slow your request rate** or batch less aggressively.
3. Request higher limits in the xAI console if you consistently hit them.

---

## Timeouts / hangs

**Meaning.** A request exceeded `XAI_TIMEOUT_MS`, or the network stalled.

**Fixes:**

1. Raise `XAI_TIMEOUT_MS` (e.g. `120000`) for large `max_tokens`, high `reasoning_effort`, or image generation.
2. Check connectivity to `api.x.ai`.
3. The server retries timeouts/network errors with backoff.

---

## Tools don't appear in the client

**Fixes:**

1. Verify the path in `args` is **absolute** and correct.
2. Confirm `command` is `node` and Node 18+ is installed.
3. Restart the MCP client after editing config.
4. Run the server manually (`XAI_API_KEY=xai-your-key node xai-mcp.mjs`) to surface startup errors.

---

## Other quick checks

| Symptom | Check |
|---------|-------|
| Cost higher than expected | Confirm `max_tokens` is set; check if `reasoning_effort` is unnecessarily high |
| Image call rejected | Key may lack the image ACL — check `xai_key` |
| Key leaking into logs | Should not happen — server redacts `xai-`; avoid pasting the key elsewhere |
| Wrong/old model behavior | Re-list with `xai_models`; the catalog and aliases change |

---

## Diagnostic toolkit

| Question | Tool |
|----------|------|
| Is my key valid + what ACLs does it have? | `xai_key` |
| Does this model exist / what modalities? | `xai_models` |
| How many tokens is this input? | `xai_tokenize` |
| Can I reach a not-yet-wrapped endpoint? | `xai_request` |

See [Error Handling](05-error-handling.md) for the full reaction matrix.

> Verification needed: confirm error strings and limits with <https://docs.x.ai>.
