import { getServerCollection } from "@/lib/server-api";
import type { WarehouseRecord } from "../warehouses/warehouses-table";
import { UnitForm } from "./unit-form";
import { UnitsTable, type UnitRecord } from "./units-table";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export async function UnitsPage({ searchParams }: { searchParams?: SearchParams }) {
  const params = (await searchParams) ?? {};
  const [units, warehouses] = await Promise.all([
    getServerCollection<UnitRecord>("/api/units"),
    getServerCollection<WarehouseRecord>("/api/warehouses"),
  ]);
  const warehouseNames = new Map(
    warehouses.records
      .filter((warehouse) => warehouse.id)
      .map((warehouse) => [warehouse.id!, warehouse.name ?? warehouse.id!]),
  );
  const unitRecords = units.records.map((unit) => ({
    ...unit,
    warehouseName: unit.warehouseId ? warehouseNames.get(unit.warehouseId) : undefined,
  }));

  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">Operations</p>
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">Units</h1>
        <p className="mt-1.5 text-sm text-muted">Manage storage units and their warehouse capacity.</p>
      </header>
      {first(params.error) && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">{first(params.error)}</p>
      )}
      {first(params.success) && (
        <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">{first(params.success)}</p>
      )}
      {warehouses.error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">Could not load warehouses: {warehouses.error}</p>
      )}
      <UnitsTable
        records={unitRecords}
        error={units.error}
        query={first(params.q)}
        page={Number(first(params.page)) || 1}
        renderCreate={<UnitForm unit={null} warehouses={warehouses.records} warehousesError={warehouses.error} />}
        renderActions={(unit) => (
          <details className="text-left">
            <summary className="cursor-pointer text-xs font-semibold text-blue-700">Edit</summary>
            <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
              <div className="max-h-[90vh] w-[min(620px,100%)] overflow-y-auto rounded-xl border border-line bg-white p-4 shadow-xl">
                <UnitForm unit={unit} warehouses={warehouses.records} warehousesError={warehouses.error} id={unit.id} />
              </div>
            </div>
          </details>
        )}
      />
    </>
  );
}
