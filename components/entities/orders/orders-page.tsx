import { getServerCollection } from "@/lib/server-api";
import type { ApiRecord } from "@/lib/api";
import type { UserRecord } from "@/components/entities/users/users-table";
import { OrderForm } from "./order-form";
import { OrdersTable, type OrderRecord } from "./orders-table";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type ProductOption = ApiRecord & { name?: string };
type LocationOption = ApiRecord & { name?: string; locationType?: string };

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export async function OrdersPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = (await searchParams) ?? {};
  const [users, products, locations] = await Promise.all([
    getServerCollection<UserRecord>("/api/users"),
    getServerCollection<ProductOption>("/api/products"),
    getServerCollection<LocationOption>("/api/locations"),
  ]);
  const userIds = users.records
    .map((user) => user.id)
    .filter((id): id is string => Boolean(id));
  const orderResults = await Promise.all(
    userIds.map((userId) =>
      getServerCollection<OrderRecord>(
        `/api/orders/user/${encodeURIComponent(userId)}`,
      ),
    ),
  );
  const orderError = orderResults.find((result) => result.error)?.error
    ?? users.error
    ?? (userIds.length ? "" : "No users are available to load the order collection.");
  const orders = orderResults
    .flatMap((result) => result.records)
    .filter((order, index, collection) =>
      collection.findIndex((candidate) => candidate.id === order.id) === index,
    );
  const records = orders.map((order) => {
    const user = users.records.find(
      (candidate) =>
        candidate.id === order.orderedBy || candidate.id === order.createdBy,
    );
    const product = products.records.find(
      (candidate) => candidate.id === order.productId,
    );
    return {
      ...order,
      customerName:
        user?.profile?.name || user?.profile?.email || order.orderedBy || "—",
      productName:
        product?.name || order.productId || "—",
    };
  });
  const formOptionsError = [users.error, products.error, locations.error]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">
          Operations
        </p>
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">
          Orders
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Create orders and track their payment and fulfillment status.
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
      <OrdersTable
        records={records}
        error={orderError}
        query={first(params.q)}
        page={Number(first(params.page)) || 1}
        renderCreate={
          <OrderForm
            order={null}
            users={users.records}
            products={products.records}
            locations={locations.records}
            optionsError={formOptionsError}
          />
        }
        renderActions={(order) => (
          <details className="text-left">
            <summary className="cursor-pointer text-xs font-semibold text-blue-700">
              Manage
            </summary>
            <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
              <div className="max-h-[90vh] w-[min(720px,100%)] overflow-y-auto rounded-xl border border-line bg-white p-4 shadow-xl">
                <OrderForm
                  order={order}
                  users={users.records}
                  products={products.records}
                  locations={locations.records}
                  optionsError={formOptionsError}
                />
              </div>
            </div>
          </details>
        )}
      />
    </>
  );
}
