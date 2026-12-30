"use server";

import { cookies } from "next/headers";
import { apiRequest, type ApiRecord } from "@/lib/api";
import {
  API_TOKEN_COOKIE,
  isReadableEndpoint,
  redirectIfUnauthorized,
} from "@/lib/server-api";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function readApiCollection(
  endpoint: string,
): Promise<ActionResult<ApiRecord[]>> {
  if (!isReadableEndpoint(endpoint)) {
    return { ok: false, error: `Unsupported API collection: ${endpoint}` };
  }

  try {
    const token = (await cookies()).get(API_TOKEN_COOKIE)?.value;
    if (!token) return { ok: false, error: "Sign in with an API token to view this data." };

    const data = await apiRequest<unknown>(endpoint, {}, token);
    if (!Array.isArray(data)) {
      throw new Error(`Expected an array response from ${endpoint}.`);
    }
    return { ok: true, data: data as ApiRecord[] };
  } catch (error) {
    await redirectIfUnauthorized(error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : `Could not load ${endpoint}.`,
    };
  }
}
