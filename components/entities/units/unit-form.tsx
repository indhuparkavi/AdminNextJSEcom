import { saveUnitAction } from "@/lib/crud-actions";
import { PopupCloseButton } from "../shared/popup-close-button";
import type { WarehouseRecord } from "../warehouses/warehouses-table";
import type { UnitRecord } from "./units-table";

const statuses = ["Active", "InActive", "Maintence"] as const;

export function UnitForm({
  unit,
  warehouses,
  warehousesError,
  id,
}: {
  unit: UnitRecord | null;
  warehouses: WarehouseRecord[];
  warehousesError: string;
  id?: string;
}) {
  const currentWarehouseId = unit?.warehouseId ?? "";

  return (
    <form action={saveUnitAction} className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2">
      <div className="flex justify-end sm:col-span-2"><PopupCloseButton /></div>
      {id && <input type="hidden" name="id" value={id} />}
      <label className="block text-xs font-semibold text-slate-700">
        Unit name
        <input className="field mt-1.5" name="name" defaultValue={unit?.name ?? ""} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Warehouse
        <select className="field mt-1.5" name="warehouseId" defaultValue={currentWarehouseId} required>
          <option value="" disabled>Select a warehouse</option>
          {currentWarehouseId && !warehouses.some((warehouse) => warehouse.id === currentWarehouseId) && (
            <option value={currentWarehouseId}>Current warehouse</option>
          )}
          {warehouses.map((warehouse) => warehouse.id && (
            <option key={warehouse.id} value={warehouse.id}>{warehouse.name ?? warehouse.id}</option>
          ))}
        </select>
        {warehousesError && (
          <span role="alert" className="mt-1 block text-[11px] font-normal text-red-700">{warehousesError}</span>
        )}
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Storage type
        <input
          className="field mt-1.5"
          name="storageType"
          defaultValue={unit?.storageType?.join(", ") ?? ""}
          placeholder="Pallet, shelf"
          required
        />
        <span className="mt-1 block text-[11px] font-normal text-muted">Separate multiple types with commas.</span>
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Status
        <select className="field mt-1.5" name="status" defaultValue={unit?.status ?? "Active"} required>
          {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Storage capacity
        <input
          className="field mt-1.5"
          type="number"
          name="storageCapacity"
          min="0"
          step="any"
          defaultValue={unit?.storageCapacity ?? ""}
          required
        />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Storage available
        <input
          className="field mt-1.5"
          type="number"
          name="storageAvailable"
          min="0"
          step="any"
          defaultValue={unit?.storageAvailable ?? ""}
          required
        />
      </label>
      <div className="sm:col-span-2">
        <button className="button-primary" type="submit">{unit ? "Save unit" : "Create unit"}</button>
      </div>
    </form>
  );
}
