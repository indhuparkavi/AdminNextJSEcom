"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import { saveWarehouseAction } from "@/lib/crud-actions";
import type { UserRecord } from "@/components/entities/users/users-table";
import { PopupCloseButton } from "../shared/popup-close-button";
import type { WarehouseRecord } from "./warehouses-table";

export function WarehouseForm({
  warehouse,
  supervisors,
  supervisorsError,
  id,
}: {
  warehouse: WarehouseRecord | null;
  supervisors: UserRecord[];
  supervisorsError: string;
  id?: string;
}) {
  console.log(warehouse);
  const address = warehouse?.location?.address;
  const supervisorId =
    warehouse?.supervisorId ?? warehouse?.supervisor?.id ?? "";
  const [values, setValues] = useState(() => ({
    name: warehouse?.name ?? "",
    status: warehouse?.status ?? "",
    storageCapacity: String(warehouse?.storageCapacity ?? ""),
    storageAvailable: String(warehouse?.storageAvailable ?? ""),
    storageOccupied: String(warehouse?.storageOccupied ?? ""),
    contactNo: warehouse?.contactNo ?? "",
    userId: supervisorId,
    locationName: warehouse?.location?.name ?? "",
    locationType: warehouse?.location?.locationType ?? "UNIT",
    street: address?.street ?? "",
    city: address?.city ?? "",
    state: address?.state ?? "",
    country: address?.country ?? "",
    zip: address?.zip ?? "",
  }));
  const [error, formAction, isPending] = useActionState(
    saveWarehouseAction,
    null,
  );
  const fieldProps = (name: keyof typeof values) => ({
    name,
    value: values[name],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setValues((current) => ({ ...current, [name]: event.target.value })),
  });

  return (
    <form
      action={formAction}
      className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2"
    >
      <div className="flex justify-end sm:col-span-2">
        <PopupCloseButton />
      </div>
      {id && <input type="hidden" name="id" value={id} />}
      {warehouse && (
        <input
          type="hidden"
          name="locationId"
          value={warehouse.location?.id ?? warehouse.locationId ?? ""}
        />
      )}
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 sm:col-span-2"
        >
          {error}
        </p>
      )}
      <label className="block text-xs font-semibold text-slate-700">
        Name
        <input className="field mt-1.5" {...fieldProps("name")} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Status
        <input className="field mt-1.5" {...fieldProps("status")} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Storage capacity
        <input
          className="field mt-1.5"
          type="number"
          min="0"
          step="any"
          {...fieldProps("storageCapacity")}
          required
        />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Storage available
        <input
          className="field mt-1.5"
          type="number"
          min="0"
          step="any"
          {...fieldProps("storageAvailable")}
          required
        />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Storage occupied
        <input
          className="field mt-1.5"
          type="number"
          min="0"
          step="any"
          {...fieldProps("storageOccupied")}
          required
        />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Contact number
        <input className="field mt-1.5" {...fieldProps("contactNo")} />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Supervisor
        <select className="field mt-1.5" {...fieldProps("userId")}>
          <option value="" disabled={supervisors.length === 0 && !supervisorId}>
            {supervisors.length === 0 ? "Not Found" : "Select a supervisor"}
          </option>
          {supervisorId &&
            !supervisors.some(
              (supervisor) => supervisor.id === supervisorId,
            ) && (
              <option value={supervisorId}>
                {[
                  warehouse?.supervisor?.profile?.name,
                  warehouse?.supervisor?.profile?.email,
                  warehouse?.supervisor?.profile?.contact,
                ]
                  .filter(Boolean)
                  .join(" · ") || "Current supervisor"}
              </option>
            )}
          {supervisors.map(
            (supervisor) =>
              supervisor.id && (
                <option key={supervisor.id} value={supervisor.id}>
                  {[
                    supervisor.profile?.name,
                    supervisor.profile?.email,
                    supervisor.profile?.contact,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Unnamed supervisor"}
                </option>
              ),
          )}
        </select>
        {supervisorsError && (
          <span
            role="alert"
            className="mt-1 block text-[11px] font-normal text-red-700"
          >
            {supervisorsError}
          </span>
        )}
      </label>
      <div className="border-t border-line pt-4 sm:col-span-2">
        <h3 className="text-sm font-semibold text-ink">Warehouse location</h3>
        <p className="mt-1 text-xs text-muted">
          {warehouse
            ? "Update the linked location and address."
            : "The backend creates its location and address with the warehouse."}
        </p>
      </div>
      <label className="block text-xs font-semibold text-slate-700">
        Location name
        <input
          className="field mt-1.5"
          {...fieldProps("locationName")}
          required
        />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Location type
        <select
          className="field mt-1.5"
          {...fieldProps("locationType")}
          required
        >
          <option value="UNIT">UNIT</option>
          <option value="SHOP">SHOP</option>
        </select>
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Street
        <input className="field mt-1.5" {...fieldProps("street")} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        City
        <input className="field mt-1.5" {...fieldProps("city")} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        State
        <input className="field mt-1.5" {...fieldProps("state")} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Country
        <input className="field mt-1.5" {...fieldProps("country")} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        ZIP / postal code
        <input className="field mt-1.5" {...fieldProps("zip")} required />
      </label>
      <div className="sm:col-span-2">
        <button className="button-primary" type="submit" disabled={isPending}>
          {isPending
            ? "Saving..."
            : warehouse
              ? "Save warehouse"
              : "Create warehouse"}
        </button>
      </div>
    </form>
  );
}
