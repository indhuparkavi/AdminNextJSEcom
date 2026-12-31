import Link from "next/link";
import type { ApiRecord } from "@/lib/api";
import { getServerCollection, getServerRecord } from "@/lib/server-api";
import type { OrderRecord } from "@/components/entities/orders/orders-table";
import type { UserRecord } from "@/components/entities/users/users-table";
import { normalizeOrderStatus } from "@/lib/order-workflow";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type InvoiceRecord = ApiRecord & {
  invoiceNo?: string;
  orderId?: string;
  productId?: string;
  quantity?: number;
  createdBy?: string;
  createdAt?: string;
};
type ProductRecord = ApiRecord & { name?: string };

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export async function InvoicesPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = (await searchParams) ?? {};
  const [invoices, users, products] = await Promise.all([
    getServerCollection<InvoiceRecord>("/api/invoices"),
    getServerCollection<UserRecord>("/api/users"),
    getServerCollection<ProductRecord>("/api/products"),
  ]);
  const rows = await Promise.all(invoices.records.map(async (invoice) => {
    const orderResult = invoice.orderId
      ? await getServerRecord<OrderRecord>(
          `/api/orders/${encodeURIComponent(invoice.orderId)}`,
        )
      : { record: null, error: "Invoice has no associated order." };
    const order = orderResult.record;
    const status = normalizeOrderStatus(order?.status || "Pending");
    const customer = users.records.find((user) =>
      user.id === (order?.orderedBy || invoice.createdBy),
    );
    const product = products.records.find((item) => item.id === invoice.productId);

    return {
      invoice,
      order,
      status,
      customerName: customer?.profile?.name || customer?.profile?.email || order?.orderedBy || invoice.createdBy || "—",
      productName: product?.name || invoice.productId || "—",
    };
  }));
  const loadError = invoices.error || users.error || products.error;

  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">
          Finance
        </p>
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">Invoices</h1>
        <p className="mt-1.5 text-sm text-muted">
          Review order invoices and proceed to payment for confirmed orders.
        </p>
      </header>

      {first(params.error) && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {first(params.error)}
        </p>
      )}
      {first(params.success) && (
        <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          {first(params.success)}
        </p>
      )}
      {loadError && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {loadError}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[760px] text-left">
          <thead>
            <tr className="border-b border-line bg-slate-50/70">
              {["Invoice", "Order", "Customer", "Product", "Amount", "Order status", "Issued"].map((heading) => (
                <th key={heading} scope="col" className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  {heading}
                </th>
              ))}
              <th scope="col" className="px-5 py-3 text-right text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length ? rows.map(({ invoice, order, status, customerName, productName }) => {
              const canPay = Boolean(
                order?.id &&
                order.orderType !== "Transfer" &&
                status === "Confirmed",
              );
              return (
                <tr key={invoice.id || invoice.invoiceNo} className="align-middle hover:bg-slate-50/60">
                  <td className="px-5 py-4 text-xs font-semibold text-slate-800">{invoice.invoiceNo || "—"}</td>
                  <td className="px-5 py-4 text-xs text-slate-700">{order?.orderNo || invoice.orderId || "—"}</td>
                  <td className="px-5 py-4 text-xs text-slate-700">{customerName}</td>
                  <td className="px-5 py-4 text-xs text-slate-700">{productName}</td>
                  <td className="px-5 py-4 text-xs font-semibold text-slate-800">
                    {order?.price != null ? order.price.toLocaleString() : "—"}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-700">{order ? status : "Order unavailable"}</td>
                  <td className="px-5 py-4 text-xs text-slate-600">{formatDate(invoice.createdAt)}</td>
                  <td className="px-5 py-4 text-right">
                    {canPay && order?.id ? (
                      <Link
                        href={`/payments/${encodeURIComponent(order.id)}`}
                        className="button-primary h-8 whitespace-nowrap"
                      >
                        Add payment
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-400">
                        {status === "Paid" ? "Paid" : "Unavailable"}
                      </span>
                    )}
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center text-sm text-muted">
                  {loadError ? "Invoices could not be loaded." : "No invoices found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
