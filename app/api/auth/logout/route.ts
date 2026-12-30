import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { API_TOKEN_COOKIE, API_USER_COOKIE } from "@/lib/server-api";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  cookieStore.delete(API_TOKEN_COOKIE);
  cookieStore.delete(API_USER_COOKIE);

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set(
    "error",
    "Your session has expired. Please sign in again.",
  );
  return NextResponse.redirect(loginUrl);
}
