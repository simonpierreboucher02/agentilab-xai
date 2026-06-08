# API Key Info

> `GET /v1/api-key` — return metadata about the calling key (redacted form, owner, ACLs, block/disable status). The full secret is never returned.

## Endpoint

```
GET https://api.x.ai/v1/api-key
```

## cURL

```bash
curl https://api.x.ai/v1/api-key \
  -H "Authorization: Bearer $XAI_API_KEY"
```

## Response body

```json
{
  "redacted_api_key": "xai-***************abcd",
  "user_id": "...",
  "name": "prod-backend",
  "team_id": "...",
  "acls": ["api-key:model:*", "api-key:endpoint:*"],
  "api_key_id": "...",
  "team_blocked": false,
  "api_key_blocked": false,
  "api_key_disabled": false
}
```

| Field | Meaning |
|-------|---------|
| `redacted_api_key` | Masked key (safe to log for identification). |
| `user_id` | Owner user ID. |
| `name` | Human label given at creation. |
| `team_id` | Owning team. |
| `api_key_id` | Stable ID of this key. |
| `acls` | Permissions, e.g. `api-key:model:*`, `api-key:endpoint:*`. |
| `team_blocked` | Team-level block (billing/abuse). |
| `api_key_blocked` | Key-level block. |
| `api_key_disabled` | Key disabled in console. |

> **Warning:** This endpoint returns only the **redacted** key. There is no API that returns the full secret after creation — if you lose it, create a new key.

## Use cases

### Health check / preflight

Confirm a key is valid and not blocked before starting a job:

```python
import os, requests, sys

r = requests.get(
    "https://api.x.ai/v1/api-key",
    headers={"Authorization": f"Bearer {os.environ['XAI_API_KEY']}"},
)
if r.status_code != 200:
    sys.exit(f"Key check failed: {r.status_code} {r.text}")

info = r.json()
if info["api_key_blocked"] or info["api_key_disabled"] or info["team_blocked"]:
    sys.exit("Key or team is blocked/disabled.")

print(f"Key '{info['name']}' OK ({info['redacted_api_key']})")
```

### Identifying which key is in use

Log `redacted_api_key` and `name` (never the full key) so you can trace which credential a service is using.

### Checking permissions

Inspect `acls` to confirm the key can reach the models/endpoints your app needs. A key restricted by ACL will get `403` on disallowed calls.

## Interpreting block/disable flags

| Flag true | Likely cause | Action |
|-----------|--------------|--------|
| `api_key_disabled` | Manually disabled in console | Re-enable or create a new key. |
| `api_key_blocked` | Policy/abuse block on the key | Contact support; rotate. |
| `team_blocked` | Billing or team-level issue | Resolve billing in console. |

## Related

- [Authentication](../01-getting-started/02-authentication.md)
- [Security & keys](../05-production-patterns/04-security-and-keys.md)
- [Errors & rate limits](15-errors-and-rate-limits.md)
