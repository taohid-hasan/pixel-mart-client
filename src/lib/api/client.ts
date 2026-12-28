export type QueryValue = string | number | boolean | null | undefined;

export type ApiRequestOptions = Omit<
  RequestInit,
  "body" | "method" | "headers" | "credentials"
> & {
  body?: unknown;
  query?: Record<string, QueryValue>;
  headers?: HeadersInit;
};

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `/api${normalizedPath}`;
  if (!query) return url;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    params.set(key, String(value));
  }
  const search = params.toString();
  return search ? `${url}?${search}` : url;
}

function extractErrorMessage(data: unknown, fallback: string) {
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    const candidate = record.message ?? record.error ?? record.detail;
    if (typeof candidate === "string" && candidate.trim()) return candidate;
  }
  if (typeof data === "string" && data.trim()) return data;
  return fallback;
}

async function parseResponse(response: Response) {
  if (response.status === 204) return undefined;
  const text = await response.text();
  if (!text) return undefined;
  const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
  const trimmed = text.trim();
  const looksLikeJson =
    trimmed.startsWith("{") ||
    trimmed.startsWith("[") ||
    (trimmed.startsWith('"') && trimmed.endsWith('"'));

  if (
    contentType.includes("application/json") ||
    contentType.includes("+json") ||
    looksLikeJson
  ) {
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
  return text;
}

export async function apiFetch<T>(
  path: string,
  init: ApiRequestOptions = {},
  method = "GET",
): Promise<T> {
  const { body, query, headers, ...rest } = init;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const finalHeaders = new Headers(headers);
  let finalBody: BodyInit | undefined;

  if (body !== undefined) {
    if (isFormData) {
      finalBody = body;
    } else {
      if (!finalHeaders.has("Content-Type")) {
        finalHeaders.set("Content-Type", "application/json");
      }
      finalBody = JSON.stringify(body);
    }
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      ...rest,
      method,
      headers: finalHeaders,
      body: finalBody,
      credentials: "include",
      cache: rest.cache ?? "no-store",
    });
  } catch {
    throw new ApiError("Network error. Please check your connection.", 0);
  }

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(data, response.statusText || "Request failed"),
      response.status,
      data,
    );
  }

  return data as T;
}

export const api = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, options, "GET"),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, body }, "POST"),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, body }, "PUT"),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, body }, "PATCH"),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, options, "DELETE"),
};
