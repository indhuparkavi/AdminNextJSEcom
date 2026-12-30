import type { ApiRecord } from "@/lib/api";
import { formatDate } from "@/lib/entities";
import { deleteSubCategoryAction } from "@/lib/crud-actions";
import { ConfirmActionForm } from "../shared/confirm-action-form";
import { EntityTable } from "../shared/entity-table";
import type { EntityColumn } from "../shared/entity-table";
import { SubCategoryForm } from "./subcategory-form";

export type CategoryRecord = ApiRecord & {
  name?: string;
  createdAt?: string;
};

export type SubCategoryRecord = ApiRecord & {
  name?: string;
  categoryId?: string;
  createdAt?: string;
};

const columns: EntityColumn<CategoryRecord>[] = [
  { key: "name", header: "Name", cell: (category) => <span className="font-semibold text-slate-800">{category.name}</span>, searchValue: (category) => category.name ?? "" },
  { key: "createdAt", header: "Created", cell: (category) => formatDate(category.createdAt) },
];

export function CategoriesTable({
  subcategories,
  renderActions,
  ...props
}: {
  records: CategoryRecord[];
  subcategories: SubCategoryRecord[];
  error: string;
  query: string;
  page: number;
  renderCreate: React.ReactNode;
  renderActions: (record: CategoryRecord) => React.ReactNode;
}) {
  const columnsWithSubcategories: EntityColumn<CategoryRecord>[] = [
    columns[0],
    {
      key: "subcategories",
      header: "Subcategories",
      cell: (category) => {
        const categorySubcategories = subcategories.filter((subcategory) => subcategory.categoryId === category.id);
        if (!categorySubcategories.length) return <span className="text-slate-400">—</span>;

        return (
          <ul className="space-y-2">
            {categorySubcategories.map((subcategory) => (
              <li key={subcategory.id} className="flex items-start justify-between gap-3">
                <span className="pt-1 text-slate-700">{subcategory.name ?? "Unnamed subcategory"}</span>
                <details className="shrink-0 text-right">
                  <summary className="cursor-pointer text-[11px] font-semibold text-blue-700">Edit</summary>
                  {category.id && (
                    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
                      <div className="max-h-[90vh] w-[min(360px,100%)] overflow-y-auto rounded-xl border border-line bg-white p-4 text-left shadow-xl">
                        <SubCategoryForm subcategory={subcategory} categoryId={category.id} />
                        {subcategory.id && (
                          <ConfirmActionForm
                            action={deleteSubCategoryAction}
                            id={subcategory.id}
                            message={`Delete subcategory "${subcategory.name ?? "Unnamed subcategory"}"? This cannot be undone.`}
                          >
                            <button type="submit" className="mt-3 text-xs font-semibold text-red-600">Delete subcategory</button>
                          </ConfirmActionForm>
                        )}
                      </div>
                    </div>
                  )}
                </details>
              </li>
            ))}
          </ul>
        );
      },
      searchValue: (category) => subcategories
        .filter((subcategory) => subcategory.categoryId === category.id)
        .map((subcategory) => subcategory.name ?? "")
        .join(" "),
    },
    ...columns.slice(1),
  ];

  return (
    <EntityTable
      {...props}
      columns={columnsWithSubcategories}
      entityLabel="categories"
      route="/categories"
      renderActions={renderActions}
    />
  );
}
