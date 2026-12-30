import Link from "next/link";
import type { ApiRecord } from "@/lib/api";
import { getServerCollection, getServerUser } from "@/lib/server-api";
import { UserForm } from "./user-form";
import type { UserRecord } from "./users-table";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function Detail({ label, value }: { label: string; value?: string | number }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">{label}</dt>
      <dd className="mt-1 text-sm text-slate-700">{value || "—"}</dd>
    </div>
  );
}

export async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: SearchParams;
}) {
  const [{ id }, query] = await Promise.all([
    params,
    searchParams ?? Promise.resolve({} as Record<string, string | string[] | undefined>),
  ]);
  const [userResult, roles] = await Promise.all([
    getServerUser<UserRecord>(id),
    getServerCollection<ApiRecord>("/api/roles"),
  ]);
  const user = userResult.record;
  const error = first(query.error) || userResult.error;
  const profile = user?.profile;

  return (
    <>
      <Link href="/users" className="mb-5 inline-flex text-xs font-semibold text-blue-700">← Back to users</Link>
      {first(query.error) && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">{first(query.error)}</p>}
      {first(query.success) && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">{first(query.success)}</p>}
      {error && !first(query.error) && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">{error}</p>}
      {user && (
        <>
          <header className="mb-6">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">User details</p>
            <h1 className="text-[26px] font-semibold tracking-tight text-ink">{profile?.name || profile?.email || user.id}</h1>
            <p className="mt-1.5 text-sm text-muted">View the user profile and addresses, or edit the saved information.</p>
          </header>
          <section className="mb-5 rounded-xl border border-line bg-white p-5 shadow-panel">
            <h2 className="mb-4 text-sm font-semibold text-ink">Profile</h2>
            <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Detail label="Name" value={profile?.name} />
              <Detail label="Email" value={profile?.email} />
              <Detail label="Contact" value={profile?.contact} />
              <Detail label="Role" value={user.role?.name} />
              <Detail label="Status" value={user.active === false ? "Inactive" : "Active"} />
              <Detail label="Gender" value={profile?.gender} />
              <Detail label="Date of birth" value={profile?.dob ? new Date(profile.dob).toLocaleDateString("en-US", { timeZone: "UTC" }) : undefined} />
              <Detail label="GST" value={profile?.gst} />
              <Detail label="PAN" value={profile?.pan} />
              <Detail label="Business type" value={profile?.businessType} />
              <Detail label="Created" value={user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { timeZone: "UTC" }) : undefined} />
            </dl>
          </section>
          <section className="mb-5 rounded-xl border border-line bg-white p-5 shadow-panel">
            <h2 className="mb-4 text-sm font-semibold text-ink">Addresses ({user.addresses?.length ?? 0})</h2>
            {user.addresses?.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {user.addresses.map((address, index) => (
                  <article key={address.id ?? index} className="rounded-lg border border-line p-4">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-xs font-semibold text-slate-700">{address.addressType ?? "Address"}</h3>
                      {address.isDefault && <span className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700">Default</span>}
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{address.street}</p>
                    <p className="mt-1 text-xs text-slate-500">{[address.city, address.state, address.zip].filter(Boolean).join(", ")}</p>
                    <p className="mt-1 text-xs text-slate-500">{address.country}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">No addresses have been added.</p>
            )}
          </section>
          <details className="rounded-xl border border-line bg-white p-4 shadow-panel">
            <summary className="button-secondary inline-flex cursor-pointer">Edit user</summary>
            <div className="mt-4"><UserForm roles={roles.records} user={user} /></div>
            {roles.error && <p role="alert" className="mt-3 text-xs text-red-700">Could not load roles: {roles.error}</p>}
          </details>
        </>
      )}
    </>
  );
}
