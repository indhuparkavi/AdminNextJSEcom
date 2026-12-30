import type { ApiRecord } from "@/lib/api";
import { deactivateUserAction } from "@/lib/crud-actions";
import { getServerCollection } from "@/lib/server-api";
import Link from "next/link";
import { ConfirmActionForm } from "../shared/confirm-action-form";
import { UserForm } from "./user-form";
import { UsersTable, type UserRecord } from "./users-table";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export async function UsersPage({ searchParams }: { searchParams?: SearchParams }) {
  const params = (await searchParams) ?? {};
  const [users, roles] = await Promise.all([
    getServerCollection<UserRecord>("/api/users"),
    getServerCollection<ApiRecord>("/api/roles"),
  ]);

  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">Access management</p>
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">Users</h1>
        <p className="mt-1.5 text-sm text-muted">Manage user profiles, roles, and multiple addresses.</p>
      </header>
      {first(params.error) && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">{first(params.error)}</p>}
      {first(params.success) && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">{first(params.success)}</p>}
      <UsersTable
        records={users.records}
        error={users.error}
        query={first(params.q)}
        page={Number(first(params.page)) || 1}
        renderCreate={<UserForm roles={roles.records} />}
        renderActions={(user) => user.id ? (
          <div className="flex items-center justify-end gap-3">
            <Link href={`/users/${encodeURIComponent(user.id)}`} className="text-xs font-semibold text-blue-700">View</Link>
            <ConfirmActionForm
              action={deactivateUserAction}
              id={user.id}
              message={`Deactivate "${user.profile?.email ?? user.id}"?`}
            >
              <button type="submit" aria-label={`Deactivate ${user.profile?.email ?? "user"}`} className="text-xs font-semibold text-red-600">Deactivate</button>
            </ConfirmActionForm>
          </div>
        ) : null}
      />
    </>
  );
}
