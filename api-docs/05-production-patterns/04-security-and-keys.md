# Security & Keys

> Protect your xAI API keys and users: keep keys server-side, rotate them, scope them, and handle data responsibly.

## Golden rules

1. **Never expose keys client-side.** No keys in browser JS, mobile apps, or public repos.
2. **Use environment variables / secret managers**, not hard-coded strings.
3. **Proxy through your backend** so the key never leaves your servers.
4. **Rotate** keys regularly and on any suspected leak.
5. **Scope** keys per environment and service.

## Why never client-side?

Anything shipped to a browser or mobile app can be extracted. A leaked `xai-...` key lets anyone spend on your account. Always call xAI from a backend you control. See [Node + Express backend](../03-code-examples/07-node-express-backend.md).

## Storing keys

| Environment | Recommended |
|-------------|-------------|
| Local dev | `.env` (git-ignored) + `XAI_API_KEY` |
| CI/CD | Encrypted secrets → env var |
| Production | Secret manager (AWS/GCP/Azure/Vault/Doppler) injected at runtime |

> **Warning:** Add `.env` to `.gitignore` before the first commit. If a key is ever committed, **rotate it** — git history is forever.

## Validate at startup

```python
import os, sys

key = os.environ.get("XAI_API_KEY")
if not key or not key.startswith("xai-"):
    sys.exit("XAI_API_KEY missing or malformed")
```

## Multiple, scoped keys

Create separate keys per environment and service so you can revoke narrowly:

- `prod-chat-service`
- `prod-batch-jobs`
- `staging`
- `local-dev-<name>`

Inspect a key's permissions and status via `GET /v1/api-key` (`acls`, `api_key_blocked`, etc.). See [API key info](../02-api-reference/07-api-key-info.md).

## Rotation procedure

1. Create a new key in the [console](https://console.x.ai).
2. Deploy it to the new env/secret.
3. Verify traffic uses the new key.
4. Revoke the old key.
5. Confirm no errors from lingering use of the old key.

Automate rotation on a schedule (e.g. quarterly) and immediately on incident.

## Detecting leaks

- **Pre-commit secret scanning** (e.g. gitleaks, trufflehog) to block commits containing `xai-` keys.
- **Log only the redacted key** (`redacted_api_key` from `GET /v1/api-key`), never the full secret.
- **Monitor spend** for anomalies; alert on unexpected spikes.

## Securing your proxy

When you wrap xAI behind your own API:

| Concern | Mitigation |
|---------|------------|
| Unauthenticated access | Require your own auth (session/JWT/API key). |
| Abuse / runaway cost | Per-user rate limits and `max_tokens` caps. |
| Prompt injection | Treat model output as untrusted; sanitize before acting on it. |
| Tool misuse | Allowlist tools; sandbox & confirm destructive actions. |
| Data leakage | Don't echo other users' data into shared contexts. |
| CORS | Restrict to your own origins. |

## Handling user data & privacy

- **Minimize** what you send — strip PII/secrets you don't need in the prompt.
- **Disclose** AI use to end users where required.
- **Region/residency:** xAI serves from regions such as `us-east-1` and `eu-west-1`; check current data-handling and regional options at [docs.x.ai](https://docs.x.ai) for compliance needs.
- **Retention:** review xAI's data-usage and retention terms for your tier before sending sensitive data.

## Prompt-injection defense

User/content input can try to override your instructions. Mitigations:

- Keep authoritative instructions in the `system` role.
- Clearly delimit untrusted content and tell the model to treat it as data, not instructions.
- Never auto-execute model-proposed actions with side effects without validation/confirmation.
- Constrain outputs with [structured outputs](../02-api-reference/09-structured-outputs.md).

## Security checklist

- [ ] No keys in client code or git.
- [ ] Keys in env/secret manager; `.env` git-ignored.
- [ ] All xAI calls behind a backend proxy.
- [ ] Per-environment, per-service scoped keys.
- [ ] Rotation process + secret scanning.
- [ ] Auth, rate limits, and `max_tokens` on the proxy.
- [ ] Output treated as untrusted; tools sandboxed.

## Related

- [API key info](../02-api-reference/07-api-key-info.md)
- [Environment variables](../01-getting-started/04-environment-variables.md)
- [Node + Express backend](../03-code-examples/07-node-express-backend.md)
