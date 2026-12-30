import { deleteCategoryAction } from "@/lib/crud-actions";
import { getServerCollection } from "@/lib/server-api";
import { ConfirmActionForm } from "../shared/confirm-action-form";
import { CategoryForm } from "./category-form";
import { CategoriesTable, type CategoryRecord, type SubCategoryRecord } from "./categories-table";
import { SubCategoryForm } from "./subcategory-form";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export async function CategoriesPage({ searchParams }: { searchParams?: SearchParams }) {
  const params = (await searchParams) ?? {};
  const [categories, subcategories] = await Promise.all([
    getServerCollection<CategoryRecord>("/api/categories"),
    getServerCollection<SubCategoryRecord>("/api/subCategories"),
  ]);

  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">Catalog</p>
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">Categories</h1>
        <p className="mt-1.5 text-sm text-muted">Create categories and organize products with subcategories.</p>
      </header>
      {first(params.error) && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">{first(params.error)}</p>}
      {first(params.success) && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">{first(params.success)}</p>}
      {subcategories.error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">Could not load subcategories: {subcategories.error}</p>}
      <CategoriesTable
        records={categories.records}
        subcategories={subcategories.records}
        error={categories.error}
        query={first(params.q)}
        page={Number(first(params.page)) || 1}
        renderCreate={<CategoryForm category={null} />}
        renderActions={(category) => (
          <div className="flex items-start justify-end gap-3">
            {category.id && (
              <details className="text-left">
                <summary className="cursor-pointer text-xs font-semibold text-blue-700">Add subcategory</summary>
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
                  <div className="max-h-[90vh] w-[min(360px,100%)] overflow-y-auto rounded-xl border border-line bg-white p-4 shadow-xl">
                    <SubCategoryForm subcategory={null} categoryId={category.id} />
                  </div>
                </div>
              </details>
            )}
            <details className="text-left">
              <summary className="cursor-pointer text-xs font-semibold text-blue-700">Edit</summary>
              <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
                <div className="max-h-[90vh] w-[min(420px,100%)] overflow-y-auto rounded-xl border border-line bg-white p-4 shadow-xl">
                  <CategoryForm category={category} id={category.id} />
                </div>
              </div>
            </details>
            {category.id && (
              <ConfirmActionForm
                action={deleteCategoryAction}
                id={category.id}
                message={`Delete category "${category.name ?? "Unnamed category"}"? This cannot be undone.`}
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
