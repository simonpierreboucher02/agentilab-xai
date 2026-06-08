import { describe, expect, it, vi } from "vitest";

import {
  handleChat,
  handleModels,
  handleImage,
  handleTokenize,
  handleKey,
  handleRequest,
} from "../src/tools.js";
import type { XaiClient } from "../src/xai-client.js";

const API_KEY = "xai-secretKey1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const CHAT_RESPONSE = {
  id: "chatcmpl-1",
  model: "grok-4.3",
  choices: [
    { message: { role: "assistant", content: "Hi!" }, finish_reason: "stop" },
  ],
  usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
};

const MODELS_RESPONSE = {
  data: [{ id: "grok-4.3", object: "model", owned_by: "xai" }],
};

const IMAGE_RESPONSE = {
  data: [{ url: "https://imgen.x.ai/example.jpeg", mime_type: "image/jpeg" }],
  usage: { cost_in_usd_ticks: 200000000 },
};

const TOKENIZE_RESPONSE = {
  token_ids: [{ token_id: 17286, string_token: "Hello" }],
};

const KEY_RESPONSE = {
  redacted_api_key: "xai-...wgmN",
  name: "test-key",
  acls: ["api-key:model:*", "api-key:endpoint:*"],
  api_key_blocked: false,
};

function mockClient(overrides: Partial<XaiClient> = {}): XaiClient {
  return {
    chat: vi.fn().mockResolvedValue(CHAT_RESPONSE),
    models: vi.fn().mockResolvedValue(MODELS_RESPONSE),
    images: vi.fn().mockResolvedValue(IMAGE_RESPONSE),
    tokenize: vi.fn().mockResolvedValue(TOKENIZE_RESPONSE),
    key: vi.fn().mockResolvedValue(KEY_RESPONSE),
    requestEndpoint: vi.fn().mockResolvedValue({ object: "response" }),
    ...overrides,
  } as unknown as XaiClient;
}

describe("handleChat", () => {
  it("returns MCP text content on success (messages form)", async () => {
    const client = mockClient();
    const result = await handleChat(client, {
      model: "grok-4.3",
      messages: [{ role: "user", content: "hi" }],
    });

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.type).toBe("text");
    expect(result.content[0]?.text).toContain("Hi!");
    expect(client.chat).toHaveBeenCalledWith(
      expect.objectContaining({ model: "grok-4.3" }),
    );
  });

  it("normalizes the prompt/system convenience form into messages", async () => {
    const client = mockClient();
    await handleChat(client, { prompt: "hi", system: "be terse" });

    expect(client.chat).toHaveBeenCalledWith(
      expect.objectContaining({
        messages: [
          { role: "system", content: "be terse" },
          { role: "user", content: "hi" },
        ],
      }),
    );
  });

  it("surfaces a validation error when neither messages nor prompt is given", async () => {
    const client = mockClient();
    const result = await handleChat(client, {} as never);

    expect(result.isError).toBe(true);
    expect(result.content[0]?.type).toBe("text");
    expect(client.chat).not.toHaveBeenCalled();
  });

  it("never includes the API key in tool output", async () => {
    const client = mockClient({
      chat: vi
        .fn()
        .mockRejectedValue(
          new Error(`boom with Authorization: Bearer ${API_KEY}`),
        ) as never,
    });

    const result = await handleChat(client, {
      model: "grok-4.3",
      messages: [{ role: "user", content: "hi" }],
    });
    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain(API_KEY);
  });
});

describe("handleModels", () => {
  it("returns the model catalog and defaults detail to basic", async () => {
    const client = mockClient();
    const result = await handleModels(client, {});

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("grok-4.3");
    expect(client.models).toHaveBeenCalledWith("basic");
  });

  it("passes the image detail through", async () => {
    const client = mockClient();
    await handleModels(client, { detail: "image" });
    expect(client.models).toHaveBeenCalledWith("image");
  });
});

describe("handleImage", () => {
  it("generates an image for a valid prompt", async () => {
    const client = mockClient();
    const result = await handleImage(client, { prompt: "a red cube" });

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("imgen.x.ai");
    expect(client.images).toHaveBeenCalledWith(
      expect.objectContaining({ prompt: "a red cube", model: "grok-imagine-image" }),
    );
  });

  it("surfaces a validation error for a missing prompt", async () => {
    const client = mockClient();
    const result = await handleImage(client, {} as never);

    expect(result.isError).toBe(true);
    expect(client.images).not.toHaveBeenCalled();
  });
});

describe("handleTokenize", () => {
  it("tokenizes text", async () => {
    const client = mockClient();
    const result = await handleTokenize(client, { text: "Hello world" });

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("token_ids");
    expect(client.tokenize).toHaveBeenCalledWith(
      expect.objectContaining({ text: "Hello world", model: "grok-4.3" }),
    );
  });
});

describe("handleKey", () => {
  it("returns redacted key info", async () => {
    const client = mockClient();
    const result = await handleKey(client, {});

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("test-key");
    expect(client.key).toHaveBeenCalledTimes(1);
  });
});

describe("handleRequest", () => {
  it("forwards method, path, and body to the client", async () => {
    const client = mockClient();
    const result = await handleRequest(client, {
      method: "POST",
      path: "/responses",
      body: { model: "grok-4.3", input: "hi" },
    });

    expect(result.isError).toBeFalsy();
    expect(client.requestEndpoint).toHaveBeenCalledWith(
      expect.objectContaining({ method: "POST", path: "/responses" }),
    );
  });

  it("surfaces a validation error for a path without a leading slash", async () => {
    const client = mockClient();
    const result = await handleRequest(client, { path: "responses" } as never);

    expect(result.isError).toBe(true);
    expect(client.requestEndpoint).not.toHaveBeenCalled();
  });
});
