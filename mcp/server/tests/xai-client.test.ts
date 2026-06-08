import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { XaiClient } from "../src/xai-client.js";
import {
  XaiAuthError,
  XaiError,
  XaiRateLimitError,
  XaiTimeoutError,
} from "../src/errors.js";

const API_KEY = "xai-secretKey1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const BASE_URL = "https://api.x.ai/v1";

const CONFIG = {
  apiKey: API_KEY,
  baseUrl: BASE_URL,
  timeoutMs: 50,
  maxRetries: 2,
} as const;

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const CHAT_RESPONSE = {
  id: "chatcmpl-123",
  model: "grok-4.3",
  choices: [
    {
      message: { role: "assistant", content: "Hello there!" },
      finish_reason: "stop",
    },
  ],
  usage: { prompt_tokens: 5, completion_tokens: 3, total_tokens: 8 },
};

describe("XaiClient", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("parses a successful chat completion (choices + usage)", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, CHAT_RESPONSE));

    const client = new XaiClient(CONFIG);
    const result = (await client.chat({
      model: "grok-4.3",
      messages: [{ role: "user", content: "hi" }],
    })) as typeof CHAT_RESPONSE;

    expect(result.id).toBe("chatcmpl-123");
    expect(result.choices[0]?.message.content).toBe("Hello there!");
    expect(result.usage.total_tokens).toBe(8);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("sends a POST with a JSON body and a Bearer header", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, CHAT_RESPONSE));

    const client = new XaiClient(CONFIG);
    await client.chat({
      model: "grok-4.3",
      messages: [{ role: "user", content: "hi" }],
    });

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit | undefined;
    expect(init?.method).toBe("POST");

    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe(`Bearer ${API_KEY}`);
    expect(headers["Content-Type"]).toBe("application/json");

    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    expect(body.model).toBe("grok-4.3");
  });

  it("maps HTTP 401 to XaiAuthError and never leaks the xai- key", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(401, {
        error: {
          message: `Missing Authentication header for key ${API_KEY}`,
          code: 401,
        },
      }),
    );

    const client = new XaiClient(CONFIG);
    let captured: unknown;
    try {
      await client.chat({
        model: "grok-4.3",
        messages: [{ role: "user", content: "hi" }],
      });
    } catch (err) {
      captured = err;
    }

    expect(captured).toBeInstanceOf(XaiAuthError);
    // The thrown error (and its serialized form) must never contain the key.
    const serialized = JSON.stringify({
      message: (captured as Error).message,
      stack: (captured as Error).stack,
      err: captured,
      details: (captured as XaiError).details,
    });
    expect(serialized).not.toContain(API_KEY);
  });

  it("treats a 200 body carrying an `error` object as a provider error", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        error: { message: "Provider returned error" },
      }),
    );

    const client = new XaiClient({ ...CONFIG, maxRetries: 0 });
    await expect(
      client.chat({
        model: "grok-4.3",
        messages: [{ role: "user", content: "hi" }],
      }),
    ).rejects.toBeInstanceOf(XaiError);
  });

  it("retries HTTP 429 and throws XaiRateLimitError after maxRetries", async () => {
    const rateLimited = () =>
      jsonResponse(429, {
        error: { message: "Rate limit exceeded", code: 429 },
      });
    // maxRetries = 2 → initial attempt + 2 retries = 3 total calls.
    fetchMock
      .mockResolvedValueOnce(rateLimited())
      .mockResolvedValueOnce(rateLimited())
      .mockResolvedValueOnce(rateLimited());

    const client = new XaiClient(CONFIG);
    await expect(
      client.chat({
        model: "grok-4.3",
        messages: [{ role: "user", content: "hi" }],
      }),
    ).rejects.toBeInstanceOf(XaiRateLimitError);
    expect(fetchMock).toHaveBeenCalledTimes(CONFIG.maxRetries + 1);
  });

  it("throws XaiTimeoutError when the request aborts", async () => {
    fetchMock.mockImplementation((_url: string, init: RequestInit) => {
      return new Promise((_resolve, reject) => {
        const signal = init?.signal;
        if (signal) {
          signal.addEventListener("abort", () => {
            const err = new Error("aborted");
            err.name = "AbortError";
            reject(err);
          });
        }
      });
    });

    const client = new XaiClient({ ...CONFIG, maxRetries: 0 });
    await expect(
      client.chat({
        model: "grok-4.3",
        messages: [{ role: "user", content: "hi" }],
      }),
    ).rejects.toBeInstanceOf(XaiTimeoutError);
  });

  it("lists models via GET (no body)", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        data: [{ id: "grok-4.3", object: "model", owned_by: "xai" }],
      }),
    );

    const client = new XaiClient(CONFIG);
    await client.models();

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit | undefined;
    expect(init?.method).toBe("GET");
    expect(init?.body).toBeUndefined();
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(`${BASE_URL}/models`);
  });

  it("routes models('language') and models('image') to the right paths", async () => {
    fetchMock.mockImplementation(() => jsonResponse(200, { models: [] }));
    const client = new XaiClient(CONFIG);

    await client.models("language");
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      `${BASE_URL}/language-models`,
    );

    await client.models("image");
    expect(String(fetchMock.mock.calls[1]?.[0])).toBe(
      `${BASE_URL}/image-generation-models`,
    );
  });

  it("fetches API key metadata from /api-key", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, { redacted_api_key: "xai-...wgmN", name: "k" }),
    );
    const client = new XaiClient(CONFIG);
    await client.key();
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(`${BASE_URL}/api-key`);
  });
});
