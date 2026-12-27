import type { ApiRecord } from "@/lib/api";
import { formatDate } from "@/lib/entities";
import { EntityTable } from "../shared/entity-table";
import type { EntityColumn } from "../shared/entity-table";
import { StatusBadge } from "../shared/status-badge";

export type WarehouseRecord = ApiRecord & {
  name?: string;
  locationId?: string;
  status?: string;
  storageCapacity?: number;
  storageAvailable?: number;
  storageOccupied?: number;
  supervisorId?: string;
  contactNo?: string;
  createdAt?: string;
};

const columns: EntityColumn<WarehouseRecord>[] = [
  { key: "name", header: "Warehouse", cell: (warehouse) => <span className="font-semibold text-slate-800">{warehouse.name}</span>, searchValue: (warehouse) => warehouse.name ?? "" },
  { key: "locationId", header: "Location ID", cell: (warehouse) => <span className="block max-w-[220px] truncate font-mono text-[10px]">{warehouse.locationId}</span>, searchValue: (warehouse) => warehouse.locationId ?? "" },
  {
    key: "capacity",
    header: "Storage",
    cell: (warehouse) => `${warehouse.storageAvailable ?? "—"} available · ${warehouse.storageOccupied ?? "—"} occupied / ${warehouse.storageCapacity ?? "—"}`,
    searchValue: (warehouse) => `${warehouse.storageAvailable ?? ""} ${warehouse.storageOccupied ?? ""} ${warehouse.storageCapacity ?? ""}`,
  },
  { key: "status", header: "Status", cell: (warehouse) => <StatusBadge value={warehouse.status ?? "Unknown"} />, searchValue: (warehouse) => warehouse.status ?? "" },
  { key: "supervisorId", header: "Supervisor ID", cell: (warehouse) => warehouse.supervisorId ?? "—", searchValue: (warehouse) => warehouse.supervisorId ?? "" },
  { key: "contactNo", header: "Contact", cell: (warehouse) => warehouse.contactNo ?? "—", searchValue: (warehouse) => warehouse.contactNo ?? "" },
  { key: "createdAt", header: "Created", cell: (warehouse) => formatDate(warehouse.createdAt) },
];

export function WarehousesTable(props: {
  records: WarehouseRecord[];
  error: string;
  query: string;
  page: number;
  lastUpdated: string | null;
  renderActions: (record: WarehouseRecord) => React.ReactNode;
}) {
  return <EntityTable {...props} columns={columns} entityLabel="warehouses" route="/warehouses" />;
}
