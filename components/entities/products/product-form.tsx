import type { ApiRecord } from "@/lib/api";
import { saveProductAction } from "@/lib/crud-actions";
import { PopupCloseButton } from "../shared/popup-close-button";
import type { ProductRecord } from "./products-table";

export function ProductForm({
  product,
  subcategories,
  id,
}: {
  product: ProductRecord | null;
  subcategories: ApiRecord[];
  id?: string;
}) {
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
        {!subcategories.length && <span className="mt-1 block text-[11px] font-normal text-amber-700">No subcategories are available. Check API access.</span>}
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Type
        <input className="field mt-1.5" name="type" defaultValue={product?.type ?? ""} />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Color
        <input className="field mt-1.5" name="color" defaultValue={product?.color ?? ""} />
      </label>
      <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
        Description
        <textarea className="field mt-1.5 min-h-24 resize-y" name="description" defaultValue={product?.description ?? ""} required rows={4} />
      </label>
      <div className="sm:col-span-2">
        <button className="button-primary" type="submit">{product ? "Save product" : "Create product"}</button>
      </div>
    </form>
  );
}
