import type { ApiRecord } from "@/lib/api";
import { formatDate } from "@/lib/entities";
import { EntityTable } from "../shared/entity-table";
import type { EntityColumn } from "../shared/entity-table";

export type CategoryRecord = ApiRecord & {
  name?: string;
  createdAt?: string;
};

const columns: EntityColumn<CategoryRecord>[] = [
  { key: "name", header: "Name", cell: (category) => <span className="font-semibold text-slate-800">{category.name}</span>, searchValue: (category) => category.name ?? "" },
  { key: "id", header: "ID", cell: (category) => <span className="block max-w-[260px] truncate font-mono text-[11px]">{category.id}</span>, searchValue: (category) => category.id ?? "" },
  { key: "createdAt", header: "Created", cell: (category) => formatDate(category.createdAt) },
];

export function CategoriesTable(props: {
  records: CategoryRecord[];
  error: string;
  query: string;
  page: number;
  lastUpdated: string | null;
  renderActions: (record: CategoryRecord) => React.ReactNode;
}) {
  return <EntityTable {...props} columns={columns} entityLabel="categories" route="/categories" />;
}
