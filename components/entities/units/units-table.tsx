import type { ApiRecord } from "@/lib/api";
import { EntityTable } from "../shared/entity-table";
import type { EntityColumn } from "../shared/entity-table";
import { StatusBadge } from "../shared/status-badge";

export type UnitRecord = ApiRecord & {
  name?: string;
  warehouseId?: string;
  warehouseName?: string;
  storageType?: string[];
  storageCapacity?: number;
  storageAvailable?: number;
  status?: string;
};

const columns: EntityColumn<UnitRecord>[] = [
  {
    key: "name",
    header: "Unit",
    cell: (unit) => <span className="font-semibold text-slate-800">{unit.name}</span>,
    searchValue: (unit) => unit.name ?? "",
  },
  {
    key: "warehouse",
    header: "Warehouse",
    cell: (unit) => unit.warehouseName ?? unit.warehouseId ?? "—",
    searchValue: (unit) => `${unit.warehouseName ?? ""} ${unit.warehouseId ?? ""}`,
  },
  {
    key: "storageType",
    header: "Storage type",
    cell: (unit) => unit.storageType?.join(", ") || "—",
    searchValue: (unit) => unit.storageType?.join(" ") ?? "",
  },
  {
    key: "capacity",
    header: "Storage",
    cell: (unit) => `${unit.storageAvailable ?? "—"} available / ${unit.storageCapacity ?? "—"}`,
    searchValue: (unit) => `${unit.storageAvailable ?? ""} ${unit.storageCapacity ?? ""}`,
  },
  {
    key: "status",
    header: "Status",
    cell: (unit) => <StatusBadge value={unit.status ?? "Unknown"} />,
    searchValue: (unit) => unit.status ?? "",
  },
];

export function UnitsTable(props: {
  records: UnitRecord[];
  error: string;
  query: string;
  page: number;
  renderCreate: React.ReactNode;
  renderActions: (record: UnitRecord) => React.ReactNode;
}) {
  return <EntityTable {...props} columns={columns} entityLabel="units" route="/units" />;
}
