import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, apiRequest, type ApiRecord } from "@/lib/api";

export const API_TOKEN_COOKIE = "admin-api-token";
export const API_USER_COOKIE = "admin-api-user";

export function getTokenExpiresAt(token: string): number | null {
  const payloadSegment = token.split(".")[1];
  if (!payloadSegment) return null;

  try {
    const payload: unknown = JSON.parse(
      Buffer.from(payloadSegment, "base64url").toString("utf8"),
    );
    if (
      !payload ||
      typeof payload !== "object" ||
      !("exp" in payload) ||
      typeof payload.exp !== "number" ||
      !Number.isFinite(payload.exp) ||
      payload.exp <= 0
    ) {
      return null;
    }

    return payload.exp * 1000;
  } catch {
    return null;
  }
}

export async function redirectIfUnauthorized(error: unknown): Promise<void> {
  if (!(error instanceof ApiError) || error.status !== 401) return;

  redirect("/api/auth/logout?reason=session-expired");
}

export type CollectionData<T extends ApiRecord = ApiRecord> = {
  records: T[];
  error: string;
  lastUpdated: string | null;
};

const READ_ENDPOINTS = new Set([
  "/api/products",
  "/api/categories",
  "/api/colors",
  "/api/locations",
  "/api/units",
  "/api/warehouses",
  "/api/users",
  "/api/users?role=Storekeeper",
  "/api/roles",
  "/api/subCategories",
  "/api/invoices",
  "/api/stock",
  "/api/ledger",
]);

const MUTATION_METHODS: Record<string, ReadonlySet<string>> = {
  "/api/orders": new Set(["POST", "PUT"]),
  "/api/products": new Set(["POST", "PUT"]),
  "/api/categories": new Set(["POST", "PUT", "DELETE"]),
  "/api/units": new Set(["POST", "PUT"]),
  "/api/subCategories": new Set(["POST", "PUT", "DELETE"]),
  "/api/warehouses": new Set(["POST", "PUT"]),
  "/api/stock": new Set(["POST", "PUT"]),
  "/api/users": new Set(["POST", "PUT", "DELETE"]),
  "/api/payments": new Set(["POST", "PUT"]),
  "/api/ledger": new Set(["POST", "PUT"]),
};

export function isReadableEndpoint(endpoint: string): boolean {
  return (
    READ_ENDPOINTS.has(endpoint) ||
    /^\/api\/orders\/[^/]+$/.test(endpoint) ||
    /^\/api\/orders\/user\/[^/]+$/.test(endpoint) ||
    /^\/api\/invoices\/[^/]+$/.test(endpoint) ||
    /^\/api\/invoices\/order\/[^/]+$/.test(endpoint) ||
    /^\/api\/payments\/invoice\/[^/]+$/.test(endpoint)
  );
}

export function isAllowedMutation(endpoint: string, method: string): boolean {
  return MUTATION_METHODS[endpoint]?.has(method) ?? false;
}

async function requestToken(): Promise<string | undefined> {
  return (await cookies()).get(API_TOKEN_COOKIE)?.value;
}

export async function mutateServerCollection(
  endpoint: string,
  method: string,
  id: string | null,
  payload?: object,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const normalizedMethod = method.toUpperCase();
  if (!isAllowedMutation(endpoint, normalizedMethod)) {
    return { ok: false, error: `Unsupported ${normalizedMethod} operation for ${endpoint}.` };
  }
  if (normalizedMethod !== "POST" && (!id || !id.trim())) {
    return { ok: false, error: "A record ID is required for this operation." };
  }
  if (normalizedMethod !== "DELETE" && (!payload || typeof payload !== "object")) {
    return { ok: false, error: "A request payload is required for this operation." };
  }

  const path = id ? `${endpoint}/${encodeURIComponent(id)}` : endpoint;
  try {
    const token = await requestToken();
    if (!token) return { ok: false, error: "Sign in with a valid API token before changing data." };

    await apiRequest<unknown>(
      path,
      {
        method: normalizedMethod,
        ...(payload ? { body: JSON.stringify(payload) } : {}),
      },
      token,
    );
    return { ok: true };
  } catch (error) {
    await redirectIfUnauthorized(error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : "The API request failed.",
    };
  }
}

export async function getServerCollection<T extends ApiRecord = ApiRecord>(
  endpoint: string,
  { nullAsEmpty = false }: { nullAsEmpty?: boolean } = {},
): Promise<CollectionData<T>> {
  if (!isReadableEndpoint(endpoint)) {
    throw new Error(`Unsupported API collection: ${endpoint}`);
  }

  try {
    const result = await apiRequest<unknown>(endpoint, {}, await requestToken());
    if (result === null && nullAsEmpty) {
      return {
        records: [],
        error: "",
        lastUpdated: new Date().toISOString(),
      };
    }
    if (!Array.isArray(result)) {
      throw new Error(`Expected an array response from ${endpoint}.`);
    }
    return {
      records: result as T[],
      error: "",
      lastUpdated: new Date().toISOString(),
    };
  } catch (error) {
    await redirectIfUnauthorized(error);
    return {
      records: [],
      error: error instanceof Error
        ? error.message
        : `Could not load ${endpoint}.`,
      lastUpdated: null,
    };
  }
}

export async function getServerRecord<T extends ApiRecord = ApiRecord>(
  endpoint: string,
): Promise<{ record: T | null; error: string }> {
  if (!isReadableEndpoint(endpoint)) {
    throw new Error(`Unsupported API record: ${endpoint}`);
  }

  try {
    const record = await apiRequest<unknown>(endpoint, {}, await requestToken());
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      return { record: null, error: "" };
    }
    return { record: record as T, error: "" };
  } catch (error) {
    await redirectIfUnauthorized(error);
    return {
      record: null,
      error: error instanceof Error ? error.message : `Could not load ${endpoint}.`,
    };
  }
}

export async function getServerUser<T extends ApiRecord = ApiRecord>(
  id: string,
): Promise<{ record: T | null; error: string; lastUpdated: string | null }> {
  if (!id.trim()) {
    return { record: null, error: "A user ID is required.", lastUpdated: null };
  }

  try {
    const record = await apiRequest<unknown>(`/api/users/${encodeURIComponent(id)}`, {}, await requestToken());
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      throw new Error("Expected a user object from the users API.");
    }
    return {
      record: record as T,
      error: "",
      lastUpdated: new Date().toISOString(),
    };
  } catch (error) {
    await redirectIfUnauthorized(error);
    return {
      record: null,
      error: error instanceof Error ? error.message : "Could not load this user.",
      lastUpdated: null,
    };
  }
}

export async function getApiToken(): Promise<string | undefined> {
  return (await cookies()).get(API_TOKEN_COOKIE)?.value;
}
