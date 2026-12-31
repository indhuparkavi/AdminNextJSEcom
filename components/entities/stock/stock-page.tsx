import { getServerCollection } from "@/lib/server-api";
import type { ApiRecord } from "@/lib/api";
import { StockForm } from "./stock-form";
import { StockTable, type StockRecord } from "./stock-table";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function relationName(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const relation = value as Record<string, unknown>;
    return typeof relation.name === "string" ? relation.name : undefined;
  }
  return undefined;
}

export async function StockPage({ searchParams }: { searchParams?: SearchParams }) {
  const params = (await searchParams) ?? {};
  const [stock, products, locations] = await Promise.all([
    getServerCollection<StockRecord>("/api/stock"),
    getServerCollection<ApiRecord>("/api/products"),
    getServerCollection<ApiRecord>("/api/locations"),
  ]);
  const productNames = new Map(
    products.records
      .filter((product) => product.id)
      .map((product) => [String(product.id), typeof product.name === "string" ? product.name : String(product.id)]),
  );
  const locationNames = new Map(
    locations.records
      .filter((location) => location.id)
      .map((location) => [
        String(location.id),
        typeof location.name === "string"
          ? `${location.name}${typeof location.locationType === "string" ? ` (${location.locationType})` : ""}`
          : String(location.id),
      ]),
  );
  const records = stock.records.map((record) => {
    const productRelation = record as StockRecord & { product?: unknown; location?: unknown };
    return {
      ...record,
      productName:
        relationName(productRelation.product) ||
        (record.productId ? productNames.get(record.productId) : undefined),
      locationName:
        relationName(productRelation.location) ||
        (record.locationId ? locationNames.get(record.locationId) : undefined),
    };
  });
  const optionsError = [products.error, locations.error].filter(Boolean).join(" ");

  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">Inventory</p>
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">Stock</h1>
        <p className="mt-1.5 text-sm text-muted">Create and update product quantities by location.</p>
      </header>
      {first(params.error) && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">{first(params.error)}</p>
      )}
      {first(params.success) && (
        <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">{first(params.success)}</p>
      )}
      <StockTable
        records={records}
        error={stock.error}
        query={first(params.q)}
        page={Number(first(params.page)) || 1}
        renderCreate={<StockForm stock={null} products={products.records} locations={locations.records} optionsError={optionsError} />}
        renderActions={(record) => (
          <details className="text-left">
            <summary className="cursor-pointer text-xs font-semibold text-blue-700">Edit</summary>
            <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
              <div className="max-h-[90vh] w-[min(620px,100%)] overflow-y-auto rounded-xl border border-line bg-white p-4 shadow-xl">
                <StockForm stock={record} products={products.records} locations={locations.records} optionsError={optionsError} />
              </div>
            </div>
          </details>
        )}
      />
    </>
  );
}
