# 04 — Security

The xAI MCP server handles a long-lived secret (your `xai-...` key) that can spend real money. Treat it accordingly.

---

## The key is money

Your `XAI_API_KEY` authorizes paid token and image usage against your account. Anyone who obtains it can spend your balance. Protect it like a credit card number.

---

## Built-in protections

| Protection | What it does |
|------------|--------------|
| **`xai-` redaction** | The server scrubs any token matching the `xai-` prefix from logs and error messages, so the key never appears in transcripts, stack traces, or debug output. |
| **Env-only key** | The key is read **only** from `XAI_API_KEY`. It is never accepted as a tool argument, so it cannot leak through call payloads. |
| **Typed errors** | Errors are normalized into typed envelopes before surfacing, preventing raw upstream responses (which could echo headers) from leaking secrets. |
| **Redacted key tool** | `xai_key` returns a `redacted_api_key` field plus metadata/ACLs — **never** the key string itself. |
| **All output redacted** | Every tool's output passes through redaction, so even a generic `xai_request` response cannot echo a `xai-` token. |

---

## Your responsibilities

1. **Never commit the real key.** Use the placeholder `xai-your-key` in any config that lands in version control. Add config files containing secrets to `.gitignore`.
2. **Inject via secret store.** In production, supply `XAI_API_KEY` from a secrets manager or environment, not a checked-in file.
3. **Scope keys with ACLs.** In the xAI console, grant each key only the ACLs it needs (e.g. chat + models, but not image generation if unused). A least-privilege key limits the blast radius of a leak. Inspect a key's ACLs with `xai_key`.
4. **Rotate on suspicion.** If a key may have leaked (e.g. pasted into a log, screen-shared), revoke it immediately in the xAI console and issue a new one.
5. **Avoid `LOG_LEVEL=debug` in shared environments.** Even with redaction, verbose logs can reveal prompts and other sensitive content.

---

## Data flow and privacy

- Prompts, images, and completions transit to xAI's API. Sensitive data sent in `messages`, `prompt`, or image inputs is exposed to xAI per its data policies.
- Image URLs you pass for vision are fetched by xAI's servers — don't pass URLs to private resources you wouldn't want xAI to access.
- Do not put secrets in prompts or system messages.

---

## Network

- All traffic goes to `XAI_API_BASE_URL` (default `https://api.x.ai/v1`) over HTTPS.
- If you set a custom base URL (proxy/relay), ensure it is also HTTPS and trusted — it will see your key and traffic.

---

## Checklist

- [ ] Real key stored in a secret manager, never in git.
- [ ] Config files with secrets are git-ignored.
- [ ] Per-app key with least-privilege ACLs in the xAI console.
- [ ] `LOG_LEVEL` not set to `debug` in production.
- [ ] Rotation plan if a key is exposed.
- [ ] No secrets placed in prompts/system messages.

See also: [Configuration](02-configuration.md), [Production Deployment](07-production-deployment.md).

> Verification needed: confirm key-scoping/ACL and data-policy details with <https://docs.x.ai>.
