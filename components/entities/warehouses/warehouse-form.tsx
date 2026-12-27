import { saveWarehouseAction } from "@/lib/crud-actions";
import type { WarehouseRecord } from "./warehouses-table";

export function WarehouseForm({
  warehouse,
  id,
}: {
  warehouse: WarehouseRecord | null;
  id?: string;
}) {
  return (
    <form action={saveWarehouseAction} className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2">
      {id && <input type="hidden" name="id" value={id} />}
      <label className="block text-xs font-semibold text-slate-700">Name<input className="field mt-1.5" name="name" defaultValue={warehouse?.name ?? ""} required /></label>
      <label className="block text-xs font-semibold text-slate-700">Status<input className="field mt-1.5" name="status" defaultValue={warehouse?.status ?? ""} required /></label>
      <label className="block text-xs font-semibold text-slate-700">Storage capacity<input className="field mt-1.5" type="number" min="0" step="any" name="storageCapacity" defaultValue={warehouse?.storageCapacity ?? ""} required /></label>
      <label className="block text-xs font-semibold text-slate-700">Storage available<input className="field mt-1.5" type="number" min="0" step="any" name="storageAvailable" defaultValue={warehouse?.storageAvailable ?? ""} required /></label>
      <label className="block text-xs font-semibold text-slate-700">Storage occupied<input className="field mt-1.5" type="number" min="0" step="any" name="storageOccupied" defaultValue={warehouse?.storageOccupied ?? ""} required /></label>
      <label className="block text-xs font-semibold text-slate-700">Contact number<input className="field mt-1.5" name="contactNo" defaultValue={warehouse?.contactNo ?? ""} /></label>
      <label className="block text-xs font-semibold text-slate-700">Supervisor ID<input className="field mt-1.5" name="supervisorId" defaultValue={warehouse?.supervisorId ?? ""} /></label>
      {warehouse ? (
        <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">Location ID<input className="field mt-1.5" name="locationId" defaultValue={warehouse.locationId ?? ""} required /></label>
      ) : (
        <>
          <div className="border-t border-line pt-4 sm:col-span-2">
            <h3 className="text-sm font-semibold text-ink">Warehouse location</h3>
            <p className="mt-1 text-xs text-muted">The backend creates its location and address with the warehouse.</p>
          </div>
          <label className="block text-xs font-semibold text-slate-700">Location name<input className="field mt-1.5" name="locationName" required /></label>
          <label className="block text-xs font-semibold text-slate-700">Location type<select className="field mt-1.5" name="locationType" defaultValue="UNIT" required><option value="UNIT">UNIT</option><option value="SHOP">SHOP</option></select></label>
          <label className="block text-xs font-semibold text-slate-700">Street<input className="field mt-1.5" name="street" required /></label>
          <label className="block text-xs font-semibold text-slate-700">City<input className="field mt-1.5" name="city" required /></label>
          <label className="block text-xs font-semibold text-slate-700">State<input className="field mt-1.5" name="state" required /></label>
          <label className="block text-xs font-semibold text-slate-700">Country<input className="field mt-1.5" name="country" required /></label>
          <label className="block text-xs font-semibold text-slate-700">ZIP / postal code<input className="field mt-1.5" name="zip" required /></label>
        </>
      )}
      <div className="sm:col-span-2"><button className="button-primary" type="submit">{warehouse ? "Save warehouse" : "Create warehouse"}</button></div>
    </form>
  );
}
