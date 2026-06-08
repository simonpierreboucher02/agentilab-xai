# Create an Account & API Key

> Step-by-step setup: create your xAI account, generate an API key, and verify it works.

## 1. Create an xAI account

1. Go to the [xAI Console](https://console.x.ai).
2. Sign in (or sign up) with your account.
3. Complete any team/workspace setup. API usage is billed to a **team**, and keys belong to a team.

## 2. Add billing

The API requires a funded account or active billing. In the console:

1. Open **Billing**.
2. Add a payment method and/or purchase credits.
3. Note your starting **rate-limit tier** (Tier 0 by default; tiers upgrade automatically as cumulative spend grows). See [Cost & billing](05-cost-and-billing.md).

## 3. Generate an API key

1. In the console, open **API Keys**.
2. Click **Create API Key**.
3. Give it a descriptive name (e.g. `prod-backend`, `local-dev`).
4. Copy the key immediately — it is shown **only once**. Keys start with `xai-`.

> **Warning:** Treat the key like a password. Store it in a secrets manager or environment variable, never in source control or client-side code. If it leaks, revoke it in the console at once.

## 4. Store the key as an environment variable

```bash
# macOS / Linux (add to ~/.zshrc or ~/.bashrc to persist)
export XAI_API_KEY="xai-...your-key..."
```

```powershell
# Windows PowerShell
setx XAI_API_KEY "xai-...your-key..."
```

See [Environment variables](04-environment-variables.md) for `.env` files and CI setups.

## 5. Verify the key

List models (a cheap, read-only call):

```bash
curl https://api.x.ai/v1/models \
  -H "Authorization: Bearer $XAI_API_KEY"
```

Or inspect the key's own metadata:

```bash
curl https://api.x.ai/v1/api-key \
  -H "Authorization: Bearer $XAI_API_KEY"
```

A `200` with JSON means you're ready. A `401` means the key is missing or wrong; a `403` means it's blocked or disabled.

## 6. Send your first generation

```bash
curl https://api.x.ai/v1/chat/completions \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "grok-4.3",
    "messages": [{"role": "user", "content": "Say hello in one sentence."}]
  }'
```

Continue to [Your first request](03-first-request.md) for SDK versions.

## Managing keys

- **Multiple keys:** Create separate keys per environment (dev/staging/prod) and per service so you can revoke narrowly.
- **Rotation:** Rotate keys periodically; create the new key, deploy it, then revoke the old one.
- **Permissions/ACLs:** A key's ACLs (e.g. `api-key:model:*`, `api-key:endpoint:*`) are visible via `GET /v1/api-key`. See [API key info](../02-api-reference/07-api-key-info.md).

## Next steps

- [Authentication](02-authentication.md)
- [Your first request](03-first-request.md)
- [Security & keys](../05-production-patterns/04-security-and-keys.md)
