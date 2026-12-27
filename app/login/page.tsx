import { redirect } from "next/navigation";
import { loginAction } from "@/lib/login-action";
import { getApiToken } from "@/lib/server-api";
import { Button } from "../base/button";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [params, token] = await Promise.all([searchParams, getApiToken()]);
  if (token) redirect("/");

  const error = first(params.error);
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-line bg-white p-7 shadow-panel">
        <div className="mb-6 grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-700">
          <span className="text-lg font-bold">N</span>
        </div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">
          Northstar Commerce Admin
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Sign in
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Enter your account contact or email and password to access the admin dashboard.
        </p>
        {error && (
          <p
            role="alert"
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-800"
          >
            {error}
          </p>
        )}
        <form className="mt-6 space-y-4">
          <label
            htmlFor="contact"
            className="block text-xs font-semibold text-slate-700"
          >
            Contact or email
            <input
              id="contact"
              name="contact"
                type="text"
              autoComplete="username"
              required
              className="field mt-1.5"
                placeholder="Enter your contact number or email"
            />
          </label>
          <label
            htmlFor="password"
            className="block text-xs font-semibold text-slate-700"
          >
            Password
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="field mt-1.5"
              placeholder="Enter your password"
            />
          </label>
          <Button action={loginAction} label="Sign In" />
        </form>
        <p className="mt-5 text-[11px] leading-relaxed text-slate-500">
          Your credentials are sent securely to the login API. Your token and
          user details are stored in HTTP-only session cookies.
        </p>
      </section>
    </main>
  );
}
