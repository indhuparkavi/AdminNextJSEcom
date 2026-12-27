import "server-only";

import { cookies } from "next/headers";
import { apiRequest, type ApiRecord } from "@/lib/api";

export const API_TOKEN_COOKIE = "admin-api-token";
export const API_USER_COOKIE = "admin-api-user";

export type CollectionData<T extends ApiRecord = ApiRecord> = {
  records: T[];
  error: string;
  lastUpdated: string | null;
};

const READ_ENDPOINTS = new Set([
  "/api/products",
  "/api/categories",
  "/api/warehouses",
  "/api/users",
  "/api/roles",
  "/api/subCategories",
]);

const MUTATION_METHODS: Record<string, ReadonlySet<string>> = {
  "/api/products": new Set(["POST", "PUT"]),
  "/api/categories": new Set(["POST", "PUT", "DELETE"]),
  "/api/warehouses": new Set(["POST", "PUT"]),
  "/api/users": new Set(["POST", "DELETE"]),
};

export function isReadableEndpoint(endpoint: string): boolean {
  return READ_ENDPOINTS.has(endpoint);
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
    return {
      ok: false,
      error: error instanceof Error ? error.message : "The API request failed.",
    };
  }
}

export async function getServerCollection<T extends ApiRecord = ApiRecord>(
  endpoint: string,
): Promise<CollectionData<T>> {
  if (!isReadableEndpoint(endpoint)) {
    throw new Error(`Unsupported API collection: ${endpoint}`);
  }

  try {
    const result = await apiRequest<unknown>(endpoint, {}, await requestToken());
    if (!Array.isArray(result)) {
      throw new Error(`Expected an array response from ${endpoint}.`);
    }
    return {
      records: result as T[],
      error: "",
      lastUpdated: new Date().toISOString(),
    };
  } catch (error) {
    return {
      records: [],
      error: error instanceof Error
        ? error.message
        : `Could not load ${endpoint}.`,
      lastUpdated: null,
    };
  }
}

export async function getApiToken(): Promise<string | undefined> {
  return (await cookies()).get(API_TOKEN_COOKIE)?.value;
}
