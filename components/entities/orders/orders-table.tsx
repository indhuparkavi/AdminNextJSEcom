import type { ApiRecord } from "@/lib/api";
import { formatDate } from "@/lib/entities";
import { EntityTable } from "../shared/entity-table";
import type { EntityColumn } from "../shared/entity-table";
import { StatusBadge } from "../shared/status-badge";

export type OrderRecord = ApiRecord & {
  orderNo?: string;
  orderType?: string;
  status?: string;
  quantity?: number;
  price?: number;
  orderedDate?: string;
  orderedBy?: string;
  createdBy?: string;
  productId?: string;
  fromLocationId?: string;
  toLocationId?: string;
  supplierName?: string;
  customerName?: string;
  productName?: string;
};

const columns: EntityColumn<OrderRecord>[] = [
  {
    key: "order",
    header: "Order",
    cell: (order) => (
      <div>
        <p className="font-semibold text-slate-800">{order.orderNo || "—"}</p>
        <p className="mt-1 text-[11px] text-slate-400">
          {formatDate(order.orderedDate)}
        </p>
      </div>
    ),
    searchValue: (order) => `${order.orderNo ?? ""} ${order.orderedDate ?? ""}`,
  },
  {
    key: "customer",
    header: "Customer",
    cell: (order) => order.customerName || order.orderedBy || "—",
    searchValue: (order) => `${order.customerName ?? ""} ${order.orderedBy ?? ""}`,
  },
  {
    key: "product",
    header: "Product",
    cell: (order) => order.productName || order.productId || "—",
    searchValue: (order) => `${order.productName ?? ""} ${order.productId ?? ""}`,
  },
  {
    key: "type",
    header: "Type",
    cell: (order) => order.orderType || "—",
    searchValue: (order) => order.orderType ?? "",
  },
  {
    key: "quantity",
    header: "Qty / Price",
    cell: (order) =>
      `${order.quantity ?? "—"} / ${order.price != null ? order.price.toLocaleString() : "—"}`,
    searchValue: (order) => `${order.quantity ?? ""} ${order.price ?? ""}`,
  },
  {
    key: "status",
    header: "Status",
    cell: (order) => <StatusBadge value={order.status || "Pending"} />,
    searchValue: (order) => order.status ?? "",
  },
];

export function OrdersTable(props: {
  records: OrderRecord[];
  error: string;
  query: string;
  page: number;
  renderCreate: React.ReactNode;
  renderActions: (record: OrderRecord) => React.ReactNode;
}) {
  return (
    <EntityTable
      {...props}
      columns={columns}
      entityLabel="orders"
      route="/orders"
    />
  );
}
