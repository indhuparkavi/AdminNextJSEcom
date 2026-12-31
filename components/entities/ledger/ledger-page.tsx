import type { ApiRecord } from "@/lib/api";
import { getServerCollection } from "@/lib/server-api";

type LedgerRecord = ApiRecord & {
  productId?: string;
  quantity?: number;
  price?: number;
  uom?: string;
  orderNo?: string;
  description?: string;
  type?: string;
  createdAt?: string;
};

type ProductRecord = ApiRecord & { name?: string };

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

function formatMoney(value?: number): string {
  return value == null
    ? "—"
    : value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export async function LedgerPage() {
  const [ledger, products] = await Promise.all([
    getServerCollection<LedgerRecord>("/api/ledger"),
    getServerCollection<ProductRecord>("/api/products"),
  ]);
  const productNames = new Map(
    products.records.map((product) => [product.id, product.name || product.id || "—"]),
  );
  const loadError = ledger.error || products.error;

  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">
          Finance
        </p>
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">Ledger</h1>
        <p className="mt-1.5 text-sm text-muted">Review inventory and accounting movements.</p>
      </header>

      {loadError && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {loadError}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[780px] text-left">
          <thead>
            <tr className="border-b border-line bg-slate-50/70">
              {["Reference", "Product", "Type", "Quantity", "UOM", "Price", "Date", "Description"].map((heading) => (
                <th key={heading} scope="col" className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ledger.records.length ? ledger.records.map((entry) => (
              <tr key={entry.id || entry.orderNo} className="hover:bg-slate-50/60">
                <td className="px-5 py-4 text-xs font-semibold text-slate-800">{entry.orderNo || entry.id || "—"}</td>
                <td className="px-5 py-4 text-xs text-slate-700">
                  {(entry.productId && productNames.get(entry.productId)) || entry.productId || "—"}
                </td>
                <td className="px-5 py-4 text-xs text-slate-700">{entry.type || "—"}</td>
                <td className="px-5 py-4 text-xs text-slate-700">{entry.quantity ?? "—"}</td>
                <td className="px-5 py-4 text-xs text-slate-700">{entry.uom || "—"}</td>
                <td className="px-5 py-4 text-xs font-semibold text-slate-800">{formatMoney(entry.price)}</td>
                <td className="px-5 py-4 text-xs text-slate-600">{formatDate(entry.createdAt)}</td>
                <td className="max-w-[220px] truncate px-5 py-4 text-xs text-slate-600">{entry.description || "—"}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center text-sm text-muted">
                  {ledger.error ? "Ledger entries could not be loaded." : "No ledger entries found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
