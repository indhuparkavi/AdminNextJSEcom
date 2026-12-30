import type { ApiRecord } from "@/lib/api";
import { EntityTable } from "../shared/entity-table";
import type { EntityColumn } from "../shared/entity-table";
import { StatusBadge } from "../shared/status-badge";

export type WarehouseRecord = ApiRecord & {
  name?: string;
  locationId?: string;
  location?: {
    id?: string;
    name?: string;
    locationType?: string;
    address?: {
      street?: string;
      city?: string;
      state?: string;
      country?: string;
      zip?: string;
    };
  };
  status?: string;
  storageCapacity?: number;
  storageAvailable?: number;
  storageOccupied?: number;
  supervisorId?: string;
  supervisor?: {
    id?: string;
    name?: string;
    profile?: {
      name?: string;
      email?: string;
      contact?: string;
    };
  };
  contactNo?: string;
};

const columns: EntityColumn<WarehouseRecord>[] = [
  { key: "name", header: "Warehouse", cell: (warehouse) => <span className="font-semibold text-slate-800">{warehouse.name}</span>, searchValue: (warehouse) => warehouse.name ?? "" },
  {
    key: "capacity",
    header: "Storage",
    cell: (warehouse) => `${warehouse.storageAvailable ?? "—"} available · ${warehouse.storageOccupied ?? "—"} occupied / ${warehouse.storageCapacity ?? "—"}`,
    searchValue: (warehouse) => `${warehouse.storageAvailable ?? ""} ${warehouse.storageOccupied ?? ""} ${warehouse.storageCapacity ?? ""}`,
  },
  { key: "status", header: "Status", cell: (warehouse) => <StatusBadge value={warehouse.status ?? "Unknown"} />, searchValue: (warehouse) => warehouse.status ?? "" },
  { key: "location", header: "Location", cell: (warehouse) => warehouse.location?.name ?? "—", searchValue: (warehouse) => warehouse.location?.name ?? "" },
  { key: "supervisor", header: "Supervisor", cell: (warehouse) => warehouse.supervisor?.profile?.name ?? warehouse.supervisor?.name ?? "—", searchValue: (warehouse) => warehouse.supervisor?.profile?.name ?? warehouse.supervisor?.name ?? "" },
  { key: "contactNo", header: "Contact", cell: (warehouse) => warehouse.contactNo ?? "—", searchValue: (warehouse) => warehouse.contactNo ?? "" },
];

export function WarehousesTable(props: {
  records: WarehouseRecord[];
  error: string;
  query: string;
  page: number;
  renderCreate: React.ReactNode;
  renderActions: (record: WarehouseRecord) => React.ReactNode;
}) {
  return <EntityTable {...props} columns={columns} entityLabel="warehouses" route="/warehouses" />;
}
