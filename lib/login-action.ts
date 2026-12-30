"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, apiRequest } from "@/lib/api";
import {
  API_TOKEN_COOKIE,
  API_USER_COOKIE,
  getTokenExpiresAt,
} from "@/lib/server-api";

function getToken(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (!value || typeof value !== "object") return null;
  const payload = value as Record<string, unknown>;
  for (const key of ["token", "accessToken", "access_token"]) {
    if (typeof payload[key] === "string" && payload[key].trim()) {
      return payload[key].trim();
    }
  }
  return null;
}

export async function loginAction(formData: FormData): Promise<never> {
  const contactValue = formData.get("contact");
  const passwordValue = formData.get("password");
  const contact = typeof contactValue === "string" ? contactValue.trim() : "";
  const password = typeof passwordValue === "string" ? passwordValue : "";

  if (!contact || !password) {
    redirect("/login?error=Contact%20and%20password%20are%20required.");
  }

  let response: unknown;
  try {
    response = await apiRequest<unknown>("/api/login", {
      method: "POST",
      body: JSON.stringify({
        ...(contact.includes("@") ? { email: contact } : { contact }),
        password,
      }),
    });
  } catch (error) {
    const message = error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : "Sign-in failed. Check your contact and password.";
    redirect(`/login?error=${encodeURIComponent(message)}`);
  }
  const token = getToken(response);
  if (!token) {
    redirect("/login?error=The%20login%20API%20did%20not%20return%20an%20access%20token.");
  }
  const expiresAt = getTokenExpiresAt(token);
  if (expiresAt !== null && expiresAt <= Date.now()) {
    redirect("/login?error=The%20login%20API%20returned%20an%20expired%20access%20token.");
  }

  let user: unknown;
  try {
    user = await apiRequest<unknown>("/api/users/user", {}, token);
  } catch (error) {
    const message = error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : "Could not load user details.";
    redirect(`/login?error=${encodeURIComponent(message)}`);
  }
  if (!user || typeof user !== "object") {
    redirect("/login?error=The%20user-details%20API%20returned%20an%20unexpected%20response.");
  }

  const cookieStore = await cookies();
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    ...(expiresAt === null ? {} : { expires: new Date(expiresAt) }),
  };
  cookieStore.set(API_TOKEN_COOKIE, token, cookieOptions);
  cookieStore.set(API_USER_COOKIE, JSON.stringify(user), cookieOptions);
  redirect("/");
}
