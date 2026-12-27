import { deleteCategoryAction } from "@/lib/crud-actions";
import { getServerCollection } from "@/lib/server-api";
import { ConfirmActionForm } from "../shared/confirm-action-form";
import { CategoryForm } from "./category-form";
import { CategoriesTable, type CategoryRecord } from "./categories-table";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export async function CategoriesPage({ searchParams }: { searchParams?: SearchParams }) {
  const params = (await searchParams) ?? {};
  const categories = await getServerCollection<CategoryRecord>("/api/categories");

  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">Catalog</p>
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">Categories</h1>
        <p className="mt-1.5 text-sm text-muted">Manage category records returned by the categories API.</p>
      </header>
      {first(params.error) && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">{first(params.error)}</p>}
      {first(params.success) && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">{first(params.success)}</p>}
      <details id="create" className="mb-5">
        <summary className="button-primary inline-flex cursor-pointer">Add category</summary>
        <div className="mt-3"><CategoryForm category={null} /></div>
      </details>
      <CategoriesTable
        records={categories.records}
        error={categories.error}
        query={first(params.q)}
        page={Number(first(params.page)) || 1}
        lastUpdated={categories.lastUpdated}
        renderActions={(category) => (
          <div className="flex items-start justify-end gap-3">
            <details className="text-left">
              <summary className="cursor-pointer text-xs font-semibold text-blue-700">Edit</summary>
              <div className="absolute z-10 mt-2 w-[min(420px,80vw)] -translate-x-[90%] rounded-xl border border-line bg-white p-3 shadow-xl">
                <CategoryForm category={category} id={category.id} />
              </div>
            </details>
            {category.id && (
              <ConfirmActionForm
                action={deleteCategoryAction}
                id={category.id}
                message={`Delete category "${category.name ?? category.id}"? This cannot be undone.`}
              >
                <button type="submit" aria-label={`Delete ${category.name ?? "category"}`} className="text-xs font-semibold text-red-600">Delete</button>
              </ConfirmActionForm>
            )}
          </div>
        )}
      />
    </>
  );
}
