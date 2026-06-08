# RAG with Grok

> Build retrieval-augmented generation on Grok — using its large context window, structured grounding, and (optionally) xAI's server-side search tools.

## Why Grok for RAG

- **Large context** (up to 1M tokens on `grok-4.3`) lets you include big retrieved passages.
- **Prompt caching** makes a stable retrieved context cheap on repeat queries (cached input ≈ $0.20/M).
- **Structured outputs** let you return grounded, typed answers with citations.
- **Agent Tools** (`web_search`, collections search) can replace or supplement your own retriever.

## Classic RAG pipeline

```
Query → Embed → Vector search → Top-k chunks → Build prompt → Grok → Answer (+ citations)
```

xAI focuses on the **generation** step; bring your own embeddings/vector store (e.g. pgvector, Pinecone, FAISS).

## Building the grounded prompt

```python
from openai import OpenAI
import os

client = OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")

SYSTEM = (
    "Answer ONLY using the provided context. "
    "If the answer is not in the context, say you don't know. "
    "Cite sources by their [id]."
)

def build_context(chunks):
    # chunks: list of {"id": "...", "text": "..."}
    return "\n\n".join(f"[{c['id']}] {c['text']}" for c in chunks)

def rag_answer(question, chunks):
    context = build_context(chunks)
    resp = client.chat.completions.create(
        model="grok-4.3",
        temperature=0.2,
        messages=[
            {"role": "system", "content": SYSTEM},
            {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {question}"},
        ],
    )
    return resp.choices[0].message.content

chunks = [
    {"id": "doc1", "text": "The refund window is 30 days from purchase."},
    {"id": "doc2", "text": "Refunds are issued to the original payment method."},
]
print(rag_answer("How long do I have to request a refund?", chunks))
```

## Maximize prompt caching

Put the **stable** part (system prompt + large reference context) **first and unchanged**; vary only the question at the end. This maximizes `cached_tokens` and cuts cost on repeated queries.

```python
# Stable prefix (cached) ──────────────► variable suffix (not cached)
messages = [
    {"role": "system", "content": SYSTEM},
    {"role": "user", "content": f"Context:\n{stable_context}"},
    {"role": "user", "content": f"Question: {question}"},
]
```

Inspect `resp.usage.prompt_tokens_details.cached_tokens` to confirm hits. See [Cost control](../05-production-patterns/01-cost-control.md).

## Structured, cited answers

```python
import json

schema = {
    "type": "object",
    "properties": {
        "answer": {"type": "string"},
        "citations": {"type": "array", "items": {"type": "string"}},
        "grounded": {"type": "boolean"},
    },
    "required": ["answer", "citations", "grounded"],
    "additionalProperties": False,
}

resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": f"Context:\n{build_context(chunks)}\n\nQuestion: refund window?"},
    ],
    response_format={"type": "json_schema",
                     "json_schema": {"name": "rag", "strict": True, "schema": schema}},
)
print(json.loads(resp.choices[0].message.content))
```

## Server-side search as RAG

Instead of (or alongside) your own retriever, let Grok search:

```python
resp = client.chat.completions.create(
    model="grok-4.3",
    messages=[{"role": "user", "content": "What are the latest changes to our public API docs?"}],
    tools=[{"type": "web_search"}],   # or collections search for your uploaded docs
)
print(resp.choices[0].message.content, resp.usage.num_sources_used)
```

See [Agent Tools](../02-api-reference/13-agent-tools-and-live-search.md). Use **collections search** for your private uploaded documents.

## Chunking with the tokenizer

Size chunks by tokens, not characters, using `/v1/tokenize-text`:

```python
import requests

def token_len(text, model="grok-4.3"):
    r = requests.post("https://api.x.ai/v1/tokenize-text",
                      headers={"Authorization": f"Bearer {os.environ['XAI_API_KEY']}"},
                      json={"model": model, "text": text}).json()
    return len(r["token_ids"])
```

## Best practices

- **Ground strictly:** instruct the model to answer only from context and to say "I don't know" otherwise.
- **Return citations** so users can verify.
- **Rerank** retrieved chunks; quality of context beats quantity.
- **Cache the stable prefix** to control cost.
- **Lower temperature** (0–0.3) for faithful answers.

## Related

- [Tokenize text](../02-api-reference/06-tokenize-text.md)
- [Structured outputs](../02-api-reference/09-structured-outputs.md)
- [Agent Tools & Live Search](../02-api-reference/13-agent-tools-and-live-search.md)
