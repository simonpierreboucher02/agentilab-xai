# 05 — Error Handling

The xAI MCP server normalizes failures into a consistent, typed error envelope and handles transient problems automatically. This page explains every failure mode and how an agent should react.

---

## Error envelope

When a tool fails, it returns an MCP error result:

```json
{
  "isError": true,
  "content": [
    { "type": "text", "text": "{\"error\":{\"type\":\"auth\",\"message\":\"Invalid API key\",\"status\":401}}" }
  ]
}
```

The `text` payload is a JSON string. Parse it to read the typed error:

| Field | Meaning |
|-------|---------|
| `type` | One of `auth`, `validation`, `rate_limit`, `timeout`, `server`, `network` |
| `message` | Human-readable cause (with any `xai-` token redacted) |
| `status` | HTTP status code when applicable |

---

## Error types

| Type | Typical status | Cause | Server behavior | Agent reaction |
|------|----------------|-------|-----------------|----------------|
| `auth` | `401` / `403` | Missing/invalid key, or key lacks ACL | Surfaced immediately (not retried) | Stop. Fix `XAI_API_KEY` or grant the ACL in the console. |
| `validation` | `400` | Bad arguments (e.g. no `messages`/`prompt`, unknown model id format) | Failed fast, before the network call when possible | Fix the arguments and retry. |
| `rate_limit` | `429` | Too many requests | **Retried** with exponential backoff (up to `XAI_MAX_RETRIES`) | If still failing, slow down. |
| `timeout` | — | Request exceeded `XAI_TIMEOUT_MS` | **Retried** with backoff | Raise `XAI_TIMEOUT_MS` for large/reasoning calls. |
| `server` | `5xx` | xAI server-side error | **Retried** with backoff | If exhausted, retry later. |
| `network` | — | Connection failure / DNS / reset | **Retried** with backoff | Check connectivity to `api.x.ai`. |

> A `404` (unknown model or endpoint) surfaces as a `validation`/`server` style error depending on the response; verify the model id with `xai_models` or the path with the docs.

---

## Automatic robustness

The server applies these without agent involvement:

- **Validation** — bad arguments fail fast with a clear message before any network call.
- **Retry** — `429`, `5xx`, timeout, and network errors are retried with exponential backoff, up to `XAI_MAX_RETRIES` (default `3`).
- **Timeout** — each request is bounded by `XAI_TIMEOUT_MS` (default `60000`); a timeout becomes a typed `timeout` error.
- **Redaction** — `xai-` tokens are removed from all error messages and logs.

> Note: every *successful* retry still bills tokens/images. Retries help with transient failures, not with cost.

---

## Recommended agent handling

```text
1. Call the tool (e.g. xai_chat).
2. If result.isError -> parse content[0].text as JSON, read error.type:
   - "auth"       -> abort; report key / ACL problem. Do not blind-retry.
   - "validation" -> fix arguments (model id, missing prompt) and retry.
   - "rate_limit" -> let server retries run; if still failing, slow down.
   - "timeout"    -> raise XAI_TIMEOUT_MS; retry once.
   - "server"     -> retry later (server already backed off).
   - "network"    -> check connectivity; retry.
3. On success -> read usage tokens; cite model id + tokens.
```

---

## Examples

**Auth error (do not retry):**

```json
{ "error": { "type": "auth", "message": "Invalid API key", "status": 401 } }
```

**ACL error (grant scope):**

```json
{ "error": { "type": "auth", "message": "API key not permitted for this endpoint", "status": 403 } }
```

**Validation error (fix args):**

```json
{ "error": { "type": "validation", "message": "Provide either `messages` or `prompt`", "status": 400 } }
```

**Rate limit (auto-retried):**

```json
{ "error": { "type": "rate_limit", "message": "Rate limit exceeded", "status": 429 } }
```

See [Troubleshooting](08-troubleshooting.md) for symptom-by-symptom fixes.

> Verification needed: confirm status codes and ACL semantics with <https://docs.x.ai>.
