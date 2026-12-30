import type { ApiRecord } from "@/lib/api";
import { createUserAction, saveUserAction } from "@/lib/crud-actions";
import { PopupCloseButton } from "../shared/popup-close-button";
import type { UserRecord } from "./users-table";
import { UserAddressFields } from "./user-address-fields";

export function UserForm({
  roles,
  user = null,
}: {
  roles: ApiRecord[];
  user?: UserRecord | null;
}) {
  return (
    <form action={user ? saveUserAction : createUserAction} className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2">
      <div className="flex justify-end sm:col-span-2"><PopupCloseButton /></div>
      {user?.id && <input type="hidden" name="id" value={user.id} />}
      <div className="border-b border-line pb-2 sm:col-span-2">
        <h2 className="text-sm font-semibold text-ink">Profile</h2>
      </div>
      <label className="block text-xs font-semibold text-slate-700">
        Name
        <input className="field mt-1.5" name="name" defaultValue={user?.profile?.name ?? ""} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Email
        <input className="field mt-1.5" name="email" type="email" defaultValue={user?.profile?.email ?? ""} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Contact
        <input className="field mt-1.5" name="contact" defaultValue={user?.profile?.contact ?? ""} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Gender
        <input className="field mt-1.5" name="gender" defaultValue={user?.profile?.gender ?? ""} />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Date of birth
        <input className="field mt-1.5" name="dob" type="date" defaultValue={user?.profile?.dob ? String(user.profile.dob).slice(0, 10) : ""} />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        GST
        <input className="field mt-1.5" name="gst" defaultValue={user?.profile?.gst ?? ""} />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        PAN
        <input className="field mt-1.5" name="pan" defaultValue={user?.profile?.pan ?? ""} />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Business type
        <input className="field mt-1.5" name="businessType" defaultValue={user?.profile?.businessType ?? ""} />
      </label>
      <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
        Role
        <select className="field mt-1.5" name="roleId" defaultValue={user?.role?.id ?? ""} required>
          <option value="">Select a role</option>
          {roles.map((role) => (
            <option key={String(role.id)} value={String(role.id)}>
              {String(role.name ?? role.id)}
            </option>
          ))}
        </select>
        {!roles.length && <span className="mt-1 block text-[11px] font-normal text-amber-700">No roles are available. Check API access.</span>}
      </label>
      <div className="border-b border-line pb-2 sm:col-span-2">
        <h2 className="text-sm font-semibold text-ink">Addresses</h2>
      </div>
      <UserAddressFields initialAddresses={user?.addresses ?? []} />
      <div className="sm:col-span-2"><button className="button-primary" type="submit">{user ? "Save user" : "Create user"}</button></div>
    </form>
  );
}
