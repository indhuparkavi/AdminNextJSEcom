import Link from "next/link";
import type { ApiRecord } from "@/lib/api";
import { getServerCollection, getServerRecord } from "@/lib/server-api";
import { normalizeOrderStatus } from "@/lib/order-workflow";
import type { OrderRecord } from "@/components/entities/orders/orders-table";
import type { UserRecord } from "@/components/entities/users/users-table";
import { recordPaymentForOrderAction } from "@/lib/crud-actions";

type InvoiceRecord = ApiRecord & { invoiceNo?: string };
type ProductOption = ApiRecord & { name?: string };

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export async function PaymentFormPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = (await searchParams) ?? {};
  const orderResult = await getServerRecord<OrderRecord>(
    `/api/orders/${encodeURIComponent(id)}`,
  );
  const order = orderResult.record;

  if (!order) {
    return (
      <section className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h1 className="text-lg font-semibold text-red-900">Payment unavailable</h1>
        <p className="mt-2 text-sm text-red-800">{orderResult.error || "The order could not be found."}</p>
        <Link href="/payments" className="button-secondary mt-5 inline-flex">Back to payments</Link>
      </section>
    );
  }

  const status = normalizeOrderStatus(order.status || "Pending");
  const eligible = status === "Confirmed"
    && order.orderType !== "Transfer";

  const [users, products, invoiceResult] = await Promise.all([
    getServerCollection<UserRecord>("/api/users"),
    getServerCollection<ProductOption>("/api/products"),
    getServerRecord<InvoiceRecord>(`/api/invoices/order/${encodeURIComponent(id)}`),
  ]);
  const customer = users.records.find((user) =>
    user.id === order.orderedBy || user.id === order.createdBy,
  );
  const product = products.records.find((item) => item.id === order.productId);
  const amount = Number(order.price || 0);

  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">Finance</p>
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">Process payment</h1>
        <p className="mt-1.5 text-sm text-muted">
          Review the order and confirm payment details.
        </p>
      </header>

      {first(query.error) && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {first(query.error)}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <form action={recordPaymentForOrderAction} className="grid gap-4 rounded-xl border border-line bg-white p-5 md:grid-cols-2">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="invoiceId" value={invoiceResult.record?.id || ""} />
          <input type="hidden" name="orderType" value={order.orderType || "Sales"} />
          <input type="hidden" name="currentStatus" value={status} />

          <div className="md:col-span-2">
            <h2 className="text-base font-semibold text-ink">Payment details</h2>
            <p className="mt-1 text-xs text-muted">Enter the method and optional transaction ID.</p>
          </div>

          <label className="block text-xs font-semibold text-slate-700">
            Payment amount
            <input
              className="field mt-1.5"
              type="number"
              name="amount"
              min="1"
              step="1"
              defaultValue={amount || ""}
              required
              readOnly
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Payment method
            <select className="field mt-1.5" name="paymentMethod" defaultValue="" required disabled={!eligible}>
              <option value="" disabled>Select a payment method</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank transfer</option>
              <option value="Card">Card</option>
              <option value="UPI">UPI</option>
            </select>
          </label>

          <label className="block text-xs font-semibold text-slate-700 md:col-span-2">
            Transaction ID <span className="font-normal text-muted">(optional)</span>
            <input className="field mt-1.5" name="transactionId" placeholder="e.g. TXN-123456" disabled={!eligible} />
          </label>

          <label className="flex items-start gap-2 text-xs text-slate-700 md:col-span-2">
            <input type="checkbox" name="confirmed" value="yes" required disabled={!eligible} className="mt-0.5" />
            <span>I confirm that the payment has been received in full.</span>
          </label>

          {!eligible && (
            <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 md:col-span-2">
              This order is currently <strong>{status}</strong> and cannot accept a payment.
            </p>
          )}

          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button type="submit" className="button-primary" disabled={!eligible}>Confirm payment</button>
            <Link href="/payments" className="button-secondary">Cancel</Link>
          </div>
        </form>

        <aside className="h-fit rounded-xl border border-line bg-white p-5">
          <h2 className="text-base font-semibold text-ink">Order summary</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Order</dt>
              <dd className="font-semibold text-slate-800">{order.orderNo || id}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Customer</dt>
              <dd className="text-right text-slate-700">
                {customer?.profile?.name || customer?.profile?.email || order.orderedBy || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Product</dt>
              <dd className="text-right text-slate-700">{product?.name || order.productId || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Quantity</dt>
              <dd className="font-medium text-slate-700">{order.quantity ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Invoice</dt>
              <dd className="text-right text-slate-700">{invoiceResult.record?.invoiceNo || "Created when confirmed"}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-line pt-3">
              <dt className="font-semibold text-slate-700">Total</dt>
              <dd className="text-lg font-bold text-ink">{amount.toLocaleString()}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </>
  );
}
