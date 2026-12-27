import type { ApiRecord } from "@/lib/api";
import { createUserAction } from "@/lib/crud-actions";

export function UserForm({ roles }: { roles: ApiRecord[] }) {
  return (
    <form action={createUserAction} className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2">
      <label className="block text-xs font-semibold text-slate-700">
        Email
        <input className="field mt-1.5" name="email" type="email" required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Contact
        <input className="field mt-1.5" name="contact" required />
      </label>
      <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
        Role
        <select className="field mt-1.5" name="roleId" defaultValue="" required>
          <option value="">Select a role</option>
          {roles.map((role) => (
            <option key={String(role.id)} value={String(role.id)}>
              {String(role.name ?? role.id)}
            </option>
          ))}
        </select>
        {!roles.length && <span className="mt-1 block text-[11px] font-normal text-amber-700">No roles are available. Check API access.</span>}
      </label>
      <div className="sm:col-span-2"><button className="button-primary" type="submit">Create user</button></div>
    </form>
  );
}
