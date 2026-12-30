import type { ApiRecord } from "@/lib/api";
import { saveProductAction } from "@/lib/crud-actions";
import { PopupCloseButton } from "../shared/popup-close-button";
import type {
  ProductRecord,
  StockRecord,
  VariantRecord,
} from "./products-table";

export function ProductForm({
  product,
  subcategories,
  colors,
  locations,
  optionsError,
  id,
}: {
  product: ProductRecord | null;
  subcategories: ApiRecord[];
  colors: ApiRecord[];
  locations: ApiRecord[];
  optionsError?: string;
  id?: string;
}) {
  const variant: VariantRecord | undefined = product?.variants?.[0];
  const stock: StockRecord | undefined =
    product?.stocks?.[0] ?? variant?.stock ?? undefined;
  const selectedColorId =
    variant?.colorId ??
    (typeof variant?.color === "object" ? variant.color?.id : "") ??
    "";

  return (
    <form action={saveProductAction} className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2">
      <div className="flex justify-end sm:col-span-2"><PopupCloseButton /></div>
      {id && <input type="hidden" name="id" value={id} />}
      <label className="block text-xs font-semibold text-slate-700">
        Name
        <input className="field mt-1.5" name="name" defaultValue={product?.name ?? ""} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Subcategory
        <select className="field mt-1.5" name="subCategoryId" defaultValue={product?.subCategoryId ?? ""} required>
          <option value="">Select a subcategory</option>
          {subcategories.map((subcategory) => (
            <option key={String(subcategory.id)} value={String(subcategory.id)}>
              {String(subcategory.name ?? subcategory.id)}
            </option>
          ))}
        </select>
        {!subcategories.length && <span className="mt-1 block text-[11px] font-normal text-amber-700">No subcategories are available.</span>}
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Type
        <input className="field mt-1.5" name="type" defaultValue={product?.type ?? ""} />
      </label>
      <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
        Description
        <textarea className="field mt-1.5 min-h-24 resize-y" name="description" defaultValue={product?.description ?? ""} required rows={4} />
      </label>
      <fieldset className="grid gap-4 rounded-lg border border-line p-4 sm:col-span-2 sm:grid-cols-2">
        <legend className="px-1 text-xs font-semibold text-slate-700">Variant details</legend>
        {variant?.id && <input type="hidden" name="variantId" value={variant.id} />}
        <label className="block text-xs font-semibold text-slate-700">
          Color
          <select className="field mt-1.5" name="colorId" defaultValue={selectedColorId} required>
            <option value="">Select a color</option>
            {colors.map((color) => (
              <option key={String(color.id)} value={String(color.id)}>
                {String(color.name ?? color.id)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Variant type
          <input className="field mt-1.5" name="variantType" defaultValue={variant?.type ?? ""} placeholder="e.g. Standard" />
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Price
          <input className="field mt-1.5" name="price" type="number" min="0" step="0.01" defaultValue={variant?.price ?? ""} required />
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Variant image URL
          <input className="field mt-1.5" name="image" type="url" defaultValue={variant?.image ?? ""} required />
        </label>
      </fieldset>
      <fieldset className="grid gap-4 rounded-lg border border-line p-4 sm:col-span-2 sm:grid-cols-2">
        <legend className="px-1 text-xs font-semibold text-slate-700">Stock and location</legend>
        {stock?.id && <input type="hidden" name="stockId" value={stock.id} />}
        <label className="block text-xs font-semibold text-slate-700">
          Location
          <select className="field mt-1.5" name="locationId" defaultValue={stock?.locationId ?? ""} required>
            <option value="">Select a location</option>
            {locations.map((location) => {
              const details = [
                typeof location.name === "string" ? location.name : "",
                typeof location.locationType === "string" ? location.locationType : "",
              ].filter(Boolean);
              return (
                <option key={String(location.id)} value={String(location.id)}>
                  {details.join(" · ") || String(location.id)}
                </option>
              );
            })}
          </select>
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Stock status
          <select className="field mt-1.5" name="stockStatus" defaultValue={stock?.status ?? "Active"} required>
            {["Active", "InActive", "Maintence", "Full", "Reserved"].map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Total quantity
          <input className="field mt-1.5" name="quantityTotal" type="number" min="0" step="0.01" defaultValue={stock?.quantityTotal ?? ""} required />
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Available quantity
          <input className="field mt-1.5" name="quantityAvailable" type="number" min="0" step="0.01" defaultValue={stock?.quantityAvailable ?? ""} required />
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Reserved quantity
          <input className="field mt-1.5" name="quantityReserved" type="number" min="0" step="0.01" defaultValue={stock?.quantityReserved ?? 0} />
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Ordered quantity
          <input className="field mt-1.5" name="quantityOrdered" type="number" min="0" step="0.01" defaultValue={stock?.quantityOrdered ?? 0} />
        </label>
      </fieldset>
      {optionsError && (
        <p role="alert" className="text-xs text-red-700 sm:col-span-2">
          {optionsError}
        </p>
      )}
      <div className="sm:col-span-2">
        <button className="button-primary" type="submit">{product ? "Save product" : "Create product"}</button>
      </div>
    </form>
  );
}
