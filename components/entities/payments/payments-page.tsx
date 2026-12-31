import type { ApiRecord } from "@/lib/api";
import { getServerCollection, getServerRecord } from "@/lib/server-api";
import type { OrderRecord } from "@/components/entities/orders/orders-table";
import type { UserRecord } from "@/components/entities/users/users-table";
import { normalizeOrderStatus } from "@/lib/order-workflow";

type InvoiceRecord = ApiRecord & {
  invoiceNo?: string;
  orderId?: string;
  productId?: string;
  quantity?: number;
  createdBy?: string;
  createdAt?: string;
};

type PaymentRecord = ApiRecord & {
  status?: string;
  invoiceId?: string;
  invoice?: { id?: string };
  createdAt?: string;
};

type ProductRecord = ApiRecord & { name?: string };

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export async function PaymentsPage() {
  const [invoices, products, users] = await Promise.all([
    getServerCollection<InvoiceRecord>("/api/invoices"),
    getServerCollection<ProductRecord>("/api/products"),
    getServerCollection<UserRecord>("/api/users"),
  ]);

  const paymentRows = await Promise.all(invoices.records.map(async (invoice) => {
    const [orderResult, paymentResult] = await Promise.all([
      invoice.orderId
        ? getServerRecord<OrderRecord>(`/api/orders/${encodeURIComponent(invoice.orderId)}`)
        : Promise.resolve({ record: null, error: "" }),
      invoice.id
        ? getServerCollection<PaymentRecord>(`/api/payments/invoice/${encodeURIComponent(invoice.id)}`)
        : Promise.resolve({ records: [], error: "", lastUpdated: null }),
    ]);

    const order = orderResult.record;
    const payment = paymentResult.records[0];
    const status = normalizeOrderStatus(order?.status || "Pending");
    const customer = users.records.find((user) => user.id === (order?.orderedBy || invoice.createdBy));
    const product = products.records.find((item) => item.id === invoice.productId);

    return {
      invoice,
      order,
      status,
      payment,
      customerName: customer?.profile?.name || customer?.profile?.email || order?.orderedBy || invoice.createdBy || "—",
      productName: product?.name || invoice.productId || "—",
    };
  }));

  const loadError = invoices.error || products.error || users.error;

  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">Finance</p>
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">Payments</h1>
        <p className="mt-1.5 text-sm text-muted">Review invoice payment activity.</p>
      </header>

      {loadError && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {loadError}
        </p>
      )}

      <section className="rounded-xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-ink">Payment activity</h2>
            <p className="mt-1 text-xs text-muted">Invoice and order payment status</p>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-700">
            {paymentRows.length} invoices
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="border-b border-line bg-slate-50/70">
                {["Invoice", "Customer", "Product", "Amount", "Order status", "Payment", "Date"].map((heading) => (
                  <th key={heading} className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {paymentRows.length ? paymentRows.map(({ invoice, order, status, payment, customerName, productName }) => (
                <tr key={invoice.id || invoice.invoiceNo} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4 text-xs font-semibold text-slate-800">{invoice.invoiceNo || "—"}</td>
                  <td className="px-5 py-4 text-xs text-slate-700">{customerName}</td>
                  <td className="px-5 py-4 text-xs text-slate-700">{productName}</td>
                  <td className="px-5 py-4 text-xs font-semibold text-slate-800">
                    {order?.price == null ? "—" : order.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-700">{status}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${payment?.status === "paid" || status === "Paid" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                      {payment?.status || (status === "Paid" ? "paid" : "unpaid")}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-600">{formatDate(payment?.createdAt || invoice.createdAt)}</td>
                </tr>
              )) : (
                <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-muted">No payment activity found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

    </>
  );
}
