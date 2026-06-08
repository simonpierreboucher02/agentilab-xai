/**
 * Typed HTTP client for the xAI (Grok) API.
 *
 * Wraps the documented v1 endpoints using the global `fetch`. Each request is
 * wrapped with a timeout and a retry policy. Non-2xx responses (or bodies
 * carrying an `error` field) are converted into typed errors via
 * `mapHttpError`.
 *
 * Auth model (important): xAI authenticates via an `Authorization: Bearer
 * <key>` HEADER (NOT a query-string parameter), where the key begins with
 * `xai-`. The chat/responses/messages/image/tokenize endpoints use POST with a
 * JSON body; catalog/info endpoints use GET. The API is OpenAI-compatible at
 * `/chat/completions` and Anthropic-compatible at `/messages`.
 *
 * Error semantics: xAI returns errors as `{"error":"message"}` (sometimes
 * `{"error":{"message",...}}`). We check `!response.ok` first; we ALSO treat a
 * 2xx body that nonetheless carries a top-level `error` field as an error —
 * this catches cases like a deprecated feature responding with an `error`
 * payload.
 */

import type { Config } from "./config.js";
import {
  mapHttpError,
  XaiTimeoutError,
  XaiError,
} from "./errors.js";
import { logger } from "./logger.js";
import { withTimeout } from "./utils/timeout.js";
import { withRetry } from "./utils/retry.js";

/* -------------------------------------------------------------------------- */
/* Request/response types                                                      */
/* -------------------------------------------------------------------------- */

/** A JSON request body. Kept broad since the tool layer validates shapes. */
export type JsonBody = Record<string, unknown>;

export type HttpMethod = "GET" | "POST";

export interface GenericRequestParams {
  /** HTTP method (defaults to GET). */
  method?: HttpMethod;
  /** Endpoint path after the base URL, e.g. "/generation?id=gen-..." or "/completions". */
  path: string;
  /** JSON request body (POST only). */
  body?: JsonBody;
}

/**
 * Xai responses are JSON objects (or, for listings, an object whose
 * `data` field is an array). We keep response types broad (`unknown`) and pass
 * results through untouched, since the tool layer serializes them verbatim for
 * the agent.
 */
export type XaiRecord = Record<string, unknown>;

/* -------------------------------------------------------------------------- */
/* Client                                                                      */
/* -------------------------------------------------------------------------- */

export class XaiClient {
  private readonly cfg: Config;

  constructor(cfg: Config) {
    this.cfg = cfg;
  }

  /** Chat completions (OpenAI-compatible): POST /chat/completions. */
  chat(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/chat/completions", body);
  }

  /**
   * List available models. `detail` selects the catalog:
   *   - "basic"    → GET /models                  (ids + pricing)
   *   - "language" → GET /language-models         (modalities, aliases, search price)
   *   - "image"    → GET /image-generation-models (image models)
   */
  models(detail: "basic" | "language" | "image" = "basic"): Promise<unknown> {
    const path =
      detail === "language"
        ? "/language-models"
        : detail === "image"
          ? "/image-generation-models"
          : "/models";
    return this.request<unknown>("GET", path);
  }

  /** Generate images with Grok Imagine: POST /images/generations. */
  images(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/images/generations", body);
  }

  /** Tokenize text for a model: POST /tokenize-text. */
  tokenize(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/tokenize-text", body);
  }

  /** Current API key metadata and ACLs: GET /api-key. */
  key(): Promise<unknown> {
    return this.request<unknown>("GET", "/api-key");
  }

  /**
   * Generic passthrough to ANY xAI endpoint not covered by a dedicated method
   * (e.g. /responses, /messages, /language-models, /deferred-completion/...).
   * `path` is the segment after the base URL, including its leading slash.
   * Defaults to GET.
   */
  requestEndpoint(p: GenericRequestParams): Promise<unknown> {
    const method = p.method ?? "GET";
    const path = p.path.startsWith("/") ? p.path : `/${p.path}`;
    return this.request<unknown>(method, path, p.body);
  }

  /* ----------------------------- internals ------------------------------- */

  private buildHeaders(method: HttpMethod): Record<string, string> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.cfg.apiKey}`,
      Accept: "application/json",
    };
    if (method === "POST") {
      headers["Content-Type"] = "application/json";
    }
    return headers;
  }

  private async request<T>(
    method: HttpMethod,
    path: string,
    body?: JsonBody,
  ): Promise<T> {
    const url = `${this.cfg.baseUrl}${path}`;
    const headers = this.buildHeaders(method);
    const serializedBody =
      method === "POST" && body !== undefined ? JSON.stringify(body) : undefined;

    return withRetry(
      async () => {
        logger.debug("xai request", { method, path });

        let response: Response;
        try {
          response = await withTimeout(
            `xai ${method} ${path}`,
            this.cfg.timeoutMs,
            (signal) =>
              fetch(url, {
                method,
                signal,
                headers,
                ...(serializedBody !== undefined ? { body: serializedBody } : {}),
              }),
          );
        } catch (err) {
          if (err instanceof XaiError) {
            throw err;
          }
          // AbortError from the timeout helper, or a network failure.
          if (err instanceof Error && err.name === "AbortError") {
            throw new XaiTimeoutError(
              `Request to ${path} timed out after ${this.cfg.timeoutMs}ms.`,
              { cause: err },
            );
          }
          throw new XaiError(
            `Network error contacting xAI ${path}: ${
              err instanceof Error ? err.message : String(err)
            }`,
            "network_error",
            { cause: err },
          );
        }

        const parsed = await this.parseBody(response);

        // 1) Non-2xx → map to a typed HTTP error.
        if (!response.ok) {
          throw mapHttpError(response.status, parsed);
        }

        // 2) Error-in-200: a body carrying a top-level `error` field. Catches
        //    cases like a deprecated feature responding with an error payload.
        if (
          parsed &&
          typeof parsed === "object" &&
          !Array.isArray(parsed) &&
          (parsed as Record<string, unknown>).error
        ) {
          throw mapHttpError(response.status, parsed);
        }

        logger.debug("xai response", {
          method,
          path,
          status: response.status,
        });
        return parsed as T;
      },
      {
        maxRetries: this.cfg.maxRetries,
        isRetryable: (err) =>
          err instanceof XaiError &&
          (err.code === "rate_limit_error" ||
            err.code === "server_error" ||
            err.code === "timeout_error" ||
            err.code === "network_error"),
      },
    );
  }

  private async parseBody(response: Response): Promise<unknown> {
    const text = await response.text();
    if (text.length === 0) {
      return undefined;
    }
    try {
      return JSON.parse(text);
    } catch {
      // Non-JSON body (rare); surface the raw text so error mapping can use it.
      return text;
    }
  }
}
