import { getServerCollection } from "@/lib/server-api";
import type { UserRecord } from "@/components/entities/users/users-table";
import { WarehouseForm } from "./warehouse-form";
import { WarehousesTable, type WarehouseRecord } from "./warehouses-table";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export async function WarehousesPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = (await searchParams) ?? {};
  const [warehouses, supervisors] = await Promise.all([
    getServerCollection<WarehouseRecord>("/api/warehouses"),
    getServerCollection<UserRecord>("/api/users?role=Storekeeper", {
      nullAsEmpty: true,
    }),
  ]);
  const warehouseRecords = warehouses.records.map((warehouse) => ({
    ...warehouse,
    supervisor:
      supervisors.records.find(
        (supervisor) => supervisor.id === warehouse.supervisorId,
      ) ?? warehouse.supervisor,
  }));
  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">
          Operations
        </p>
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">
          Warehouses
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Manage warehouse capacity and related location records.
        </p>
      </header>
      {first(params.error) && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {first(params.error)}
        </p>
      )}
      {first(params.success) && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
        >
          {first(params.success)}
        </p>
      )}
      <WarehousesTable
        records={warehouseRecords}
        error={warehouses.error}
        query={first(params.q)}
        page={Number(first(params.page)) || 1}
        renderCreate={
          <WarehouseForm
            warehouse={null}
            supervisors={supervisors.records}
            supervisorsError={supervisors.error}
          />
        }
        renderActions={(warehouse) => (
          <details className="text-left">
            <summary className="cursor-pointer text-xs font-semibold text-blue-700">
              Edit
            </summary>
            <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
              <div className="max-h-[90vh] w-[min(620px,100%)] overflow-y-auto rounded-xl border border-line bg-white p-4 shadow-xl">
                <WarehouseForm
                  warehouse={warehouse}
                  supervisors={supervisors.records}
                  supervisorsError={supervisors.error}
                  id={warehouse.id}
                />
              </div>
            </div>
          </details>
        )}
      />
    </>
  );
}
