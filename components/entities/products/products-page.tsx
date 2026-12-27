import type { ApiRecord } from "@/lib/api";
import { getServerCollection } from "@/lib/server-api";
import { ProductForm } from "./product-form";
import { ProductsTable, type ProductRecord } from "./products-table";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export async function ProductsPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = (await searchParams) ?? {};
  const [products, subcategories] = await Promise.all([
    getServerCollection<ProductRecord>("/api/products"),
    getServerCollection<ApiRecord>("/api/subCategories"),
  ]);
  const query = first(params.q);
  const page = Number(first(params.page)) || 1;
  console.log(subcategories);
  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">
          Catalog
        </p>
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">
          Products
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Manage products returned by the products API.
        </p>
      </header>
      {first(params.error) && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {first(params.error)}
        </p>
      )}
      {first(params.success) && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
        >
          {first(params.success)}
        </p>
      )}
      <details id="create" className="mb-5">
        <summary className="button-primary inline-flex cursor-pointer">
          Add product
        </summary>
        <div className="mt-3">
          <ProductForm product={null} subcategories={subcategories.records} />
        </div>
      </details>
      <ProductsTable
        records={products.records}
        error={products.error}
        query={query}
        page={page}
        lastUpdated={products.lastUpdated}
        renderActions={(product) => (
          <details className="text-left">
            <summary className="cursor-pointer text-xs font-semibold text-blue-700">
              Edit
            </summary>
            <div className="absolute z-10 mt-2 w-[min(620px,80vw)] -translate-x-[90%] rounded-xl border border-line bg-white p-3 shadow-xl">
              <ProductForm
                product={product}
                subcategories={subcategories.records}
                id={product.id}
              />
            </div>
          </details>
        )}
      />
    </>
  );
}
