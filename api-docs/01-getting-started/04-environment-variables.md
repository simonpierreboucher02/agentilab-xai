# Environment Variables

> How to store and load `XAI_API_KEY` safely across shells, `.env` files, Docker, and CI.

The canonical environment variable name used throughout this documentation is:

```
XAI_API_KEY
```

## Shell (macOS / Linux)

Set for the current session:

```bash
export XAI_API_KEY="xai-...your-key..."
```

Persist by adding the line to `~/.zshrc` (zsh) or `~/.bashrc` (bash), then `source` it.

## Shell (Windows)

```powershell
# PowerShell — persists for future sessions
setx XAI_API_KEY "xai-...your-key..."

# Current session only
$env:XAI_API_KEY = "xai-...your-key..."
```

## `.env` files

Create a `.env` (and **add it to `.gitignore`**):

```
XAI_API_KEY=xai-...your-key...
```

> **Warning:** Never commit `.env`. Add `.env` to `.gitignore` before your first commit.

### Python — python-dotenv

```python
from dotenv import load_dotenv
from openai import OpenAI
import os

load_dotenv()  # reads .env into os.environ
client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")
```

### Node.js

```javascript
import "dotenv/config"; // or: require("dotenv").config();

const key = process.env.XAI_API_KEY;
```

Node 20.6+ can load a file natively without the package:

```bash
node --env-file=.env app.js
```

## Reading the variable

| Language | Access |
|----------|--------|
| Bash | `$XAI_API_KEY` |
| Python | `os.environ["XAI_API_KEY"]` |
| JavaScript / TypeScript | `process.env.XAI_API_KEY` |

> **Note:** Use `os.environ["XAI_API_KEY"]` (raises if missing) rather than `os.getenv` with a silent default, so misconfiguration fails loudly.

## Docker

```dockerfile
# Do NOT bake secrets into the image. Pass at runtime:
# docker run -e XAI_API_KEY=$XAI_API_KEY my-image
```

```yaml
# docker-compose.yml
services:
  app:
    image: my-image
    environment:
      - XAI_API_KEY=${XAI_API_KEY}   # from host env or compose .env
```

## CI/CD

Store the key as an encrypted secret in your CI provider, then expose it as an env var.

```yaml
# GitHub Actions
jobs:
  build:
    runs-on: ubuntu-latest
    env:
      XAI_API_KEY: ${{ secrets.XAI_API_KEY }}
    steps:
      - run: python run_tests.py
```

## Production secrets managers

Prefer a managed secret store (AWS Secrets Manager, GCP Secret Manager, Azure Key Vault, HashiCorp Vault, Doppler) over plain env vars in production. Inject into the process at startup; rotate without redeploying code. See [Security & keys](../05-production-patterns/04-security-and-keys.md).

## Validate at startup

```python
import os, sys

key = os.environ.get("XAI_API_KEY")
if not key or not key.startswith("xai-"):
    sys.exit("XAI_API_KEY is missing or malformed.")
```

## Next steps

- [Authentication](02-authentication.md)
- [Cost & billing](05-cost-and-billing.md)
- [Security & keys](../05-production-patterns/04-security-and-keys.md)
