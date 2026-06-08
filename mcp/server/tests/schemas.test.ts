import { describe, expect, it } from "vitest";

import { chatInputSchema } from "../src/schemas/chat.schema.js";
import { modelsInputSchema } from "../src/schemas/models.schema.js";
import { imageInputSchema } from "../src/schemas/image.schema.js";
import { tokenizeInputSchema } from "../src/schemas/tokenize.schema.js";
import { keyInputSchema } from "../src/schemas/key.schema.js";
import { requestInputSchema } from "../src/schemas/request.schema.js";

describe("chatInputSchema", () => {
  it("defaults model to grok-4.3 and max_tokens to 1024", () => {
    const parsed = chatInputSchema.parse({
      messages: [{ role: "user", content: "hi" }],
    });
    expect(parsed.model).toBe("grok-4.3");
    expect(parsed.max_tokens).toBe(1024);
  });

  it("accepts the prompt convenience form", () => {
    const parsed = chatInputSchema.parse({ prompt: "hi" });
    expect(parsed.prompt).toBe("hi");
    expect(parsed.model).toBe("grok-4.3");
  });

  it("requires either messages or prompt", () => {
    expect(chatInputSchema.safeParse({}).success).toBe(false);
    expect(chatInputSchema.safeParse({ messages: [] }).success).toBe(false);
  });

  it("rejects an invalid role", () => {
    expect(
      chatInputSchema.safeParse({
        messages: [{ role: "robot", content: "hi" }],
      }).success,
    ).toBe(false);
  });

  it("passes through extra fields verbatim", () => {
    const parsed = chatInputSchema.parse({
      prompt: "hi",
      seed: 42,
      response_format: { type: "json_object" },
    });
    expect((parsed as Record<string, unknown>).seed).toBe(42);
    expect((parsed as Record<string, unknown>).response_format).toEqual({
      type: "json_object",
    });
  });
});

describe("modelsInputSchema", () => {
  it("defaults detail to basic", () => {
    expect(modelsInputSchema.parse({}).detail).toBe("basic");
  });

  it("accepts language and image", () => {
    expect(modelsInputSchema.parse({ detail: "language" }).detail).toBe(
      "language",
    );
    expect(modelsInputSchema.parse({ detail: "image" }).detail).toBe("image");
  });

  it("rejects an unknown detail", () => {
    expect(modelsInputSchema.safeParse({ detail: "everything" }).success).toBe(
      false,
    );
  });
});

describe("imageInputSchema", () => {
  it("requires a prompt and defaults model/n", () => {
    const parsed = imageInputSchema.parse({ prompt: "a red cube" });
    expect(parsed.model).toBe("grok-imagine-image");
    expect(parsed.n).toBe(1);
  });

  it("fails without a prompt", () => {
    expect(imageInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("tokenizeInputSchema", () => {
  it("requires text and defaults model", () => {
    const parsed = tokenizeInputSchema.parse({ text: "hello" });
    expect(parsed.model).toBe("grok-4.3");
  });

  it("fails without text", () => {
    expect(tokenizeInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("keyInputSchema", () => {
  it("accepts an empty object", () => {
    expect(keyInputSchema.safeParse({}).success).toBe(true);
  });
});

describe("requestInputSchema", () => {
  it("defaults method to GET", () => {
    const parsed = requestInputSchema.parse({ path: "/language-models" });
    expect(parsed.method).toBe("GET");
  });

  it("requires the path to start with '/'", () => {
    expect(requestInputSchema.safeParse({ path: "responses" }).success).toBe(
      false,
    );
  });

  it("accepts a query string", () => {
    expect(
      requestInputSchema.safeParse({ path: "/deferred-completion?id=abc" })
        .success,
    ).toBe(true);
  });

  it("fails when path is missing", () => {
    expect(requestInputSchema.safeParse({}).success).toBe(false);
  });
});
