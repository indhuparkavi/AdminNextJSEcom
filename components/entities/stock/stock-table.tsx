import type { ApiRecord } from "@/lib/api";
import { formatDate } from "@/lib/entities";
import { EntityTable } from "../shared/entity-table";
import type { EntityColumn } from "../shared/entity-table";
import { StatusBadge } from "../shared/status-badge";

export type StockRecord = ApiRecord & {
  quantityTotal?: number;
  quantityAvailable?: number;
  quantityReserved?: number;
  quantityOrdered?: number;
  productId?: string;
  locationId?: string;
  status?: string;
  productName?: string;
  locationName?: string;
  createdAt?: string;
  updatedAt?: string;
};

const columns: EntityColumn<StockRecord>[] = [
  {
    key: "product",
    header: "Product",
    cell: (stock) => stock.productName || stock.productId || "—",
    searchValue: (stock) => `${stock.productName ?? ""} ${stock.productId ?? ""}`,
  },
  {
    key: "location",
    header: "Location",
    cell: (stock) => stock.locationName || stock.locationId || "—",
    searchValue: (stock) => `${stock.locationName ?? ""} ${stock.locationId ?? ""}`,
  },
  {
    key: "quantities",
    header: "Quantities",
    cell: (stock) => (
      <div className="space-y-1">
        <p>Total: {stock.quantityTotal ?? "—"}</p>
        <p>Available: {stock.quantityAvailable ?? "—"}</p>
        <p>Reserved: {stock.quantityReserved ?? 0}</p>
        <p>Ordered: {stock.quantityOrdered ?? 0}</p>
      </div>
    ),
    searchValue: (stock) => `${stock.quantityTotal ?? ""} ${stock.quantityAvailable ?? ""} ${stock.quantityReserved ?? ""} ${stock.quantityOrdered ?? ""}`,
  },
  {
    key: "status",
    header: "Status",
    cell: (stock) => <StatusBadge value={stock.status || "Active"} />,
    searchValue: (stock) => stock.status ?? "",
  },
  {
    key: "updated",
    header: "Updated",
    cell: (stock) => formatDate(stock.updatedAt || stock.createdAt),
    searchValue: (stock) => stock.updatedAt || stock.createdAt || "",
  },
];

export function StockTable(props: {
  records: StockRecord[];
  error: string;
  query: string;
  page: number;
  renderCreate: React.ReactNode;
  renderActions: (record: StockRecord) => React.ReactNode;
}) {
  return <EntityTable {...props} columns={columns} entityLabel="stock" route="/stock" />;
}
