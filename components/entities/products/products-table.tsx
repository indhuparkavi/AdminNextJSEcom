import type { ApiRecord } from "@/lib/api";
import { formatDate } from "@/lib/entities";
import { EntityTable } from "../shared/entity-table";
import type { EntityColumn } from "../shared/entity-table";

export type ProductRecord = ApiRecord & {
  name?: string;
  description?: string;
  subCategoryId?: string;
  type?: string | null;
  color?: string | null;
  createdAt?: string;
};

const columns: EntityColumn<ProductRecord>[] = [
  {
    key: "name",
    header: "Product",
    cell: (product) => <div className="min-w-0"><p className="truncate font-semibold text-slate-800">{product.name}</p><p className="mt-1 truncate text-[11px] text-slate-400">{product.description}</p></div>,
    searchValue: (product) => `${product.name ?? ""} ${product.description ?? ""}`,
  },
  {
    key: "subCategoryId",
    header: "Subcategory ID",
    cell: (product) => <span className="block max-w-[220px] truncate font-mono text-[10px]">{product.subCategoryId}</span>,
    searchValue: (product) => product.subCategoryId ?? "",
  },
  { key: "type", header: "Type", cell: (product) => product.type || "—", searchValue: (product) => product.type ?? "" },
  { key: "color", header: "Color", cell: (product) => product.color || "—", searchValue: (product) => product.color ?? "" },
  { key: "createdAt", header: "Created", cell: (product) => formatDate(product.createdAt) },
];

export function ProductsTable(props: {
  records: ProductRecord[];
  error: string;
  query: string;
  page: number;
  lastUpdated: string | null;
  renderActions: (record: ProductRecord) => React.ReactNode;
}) {
  return <EntityTable {...props} columns={columns} entityLabel="products" route="/products" />;
}
