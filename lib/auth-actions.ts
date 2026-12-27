"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_TOKEN_COOKIE, API_USER_COOKIE } from "@/lib/server-api";

export async function logoutAction(): Promise<never> {
  const cookieStore = await cookies();
  cookieStore.delete(API_TOKEN_COOKIE);
  cookieStore.delete(API_USER_COOKIE);
  redirect("/login");
}
