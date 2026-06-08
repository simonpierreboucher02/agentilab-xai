# Reference — Common Errors

Error catalog for the xAI MCP server and the correct agent reaction to each. Errors surface as `{ "isError": true, "content": [{ "type": "text", "text": "<json>" }] }`; the `text` is a JSON string with `{ "error": { "type", "message", "status? } }` and any `xai-` token redacted.

---

## Quick table

| `error.type` / status | Cause | Reaction |
|-----------------------|-------|----------|
| `auth` / `401` | Missing/invalid `XAI_API_KEY` | Stop; fix the key. Don't retry blindly. |
| `auth` / `403` | Key lacks the endpoint's ACL | Grant the scope in the console; check `xai_key`. |
| `validation` / `400` | Bad arguments | Fix args (e.g. provide `messages` or `prompt`) and retry. |
| `rate_limit` / `429` | Rate limited | Let server retries run; back off. |
| `timeout` | Exceeded `XAI_TIMEOUT_MS` | Raise the timeout; retry once. |
| `server` / `5xx` | xAI server error | Server retries; then retry later. |
| `network` | Connection failure | Check connectivity to `api.x.ai`; retry. |
| `404` | Unknown model or endpoint | Verify id with `xai_models` / path with docs. |

---

## `auth` — `401` unauthorized

The key is missing, malformed, or revoked. Confirm `XAI_API_KEY` is set in the MCP env and starts with `xai-`. Restart the client after fixing. Do not loop retries — they will all fail.

## `auth` — `403` forbidden (ACL)

The key is valid but lacks the ACL for the endpoint (e.g. image generation or tokenize). Call `xai_key`, inspect `acls`, and grant the missing scope in the xAI console (or use a key that has it).

## `validation` — `400`

Bad arguments. Most common: calling `xai_chat` with **neither** `messages` **nor** `prompt`. Also: wrong types, malformed image content parts, or an invalid `response_format`. Fix and retry.

## `rate_limit` — `429`

Too many requests. The server auto-retries with exponential backoff (`XAI_MAX_RETRIES`). If still failing, slow down, batch less, or request higher limits in the console.

## `timeout`

The request exceeded `XAI_TIMEOUT_MS`. Common on large `max_tokens`, high `reasoning_effort`, or image generation. Raise `XAI_TIMEOUT_MS` (e.g. `120000`) and retry.

## `server` / `network`

Transient infrastructure failures. The server retries with backoff. If exhausted, wait and retry; check connectivity to `api.x.ai` for `network` errors.

## `404` — model/endpoint not found

The model id is wrong/stale, or the `xai_request` path doesn't exist. Re-list with `xai_models` (`detail: "language"`/`"image"`) and use an exact id; verify paths against <https://docs.x.ai>.

---

## Decision flow

```text
auth/401        -> fix key, stop
auth/403        -> grant ACL (check xai_key)
validation/400  -> fix args (messages|prompt), retry
rate_limit/429  -> back off (server already retries)
timeout         -> raise XAI_TIMEOUT_MS, retry once
server/network  -> retry later
404             -> verify id/path via xai_models / docs
success         -> cite model id + usage tokens
```

See the MCP [Error Handling](../../mcp/docs/05-error-handling.md) and [Troubleshooting](../../mcp/docs/08-troubleshooting.md).
