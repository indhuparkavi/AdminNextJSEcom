import { saveSubCategoryAction } from "@/lib/crud-actions";
import { PopupCloseButton } from "../shared/popup-close-button";
import type { SubCategoryRecord } from "./categories-table";

export function SubCategoryForm({
  subcategory,
  categoryId,
}: {
  subcategory: SubCategoryRecord | null;
  categoryId: string;
}) {
  return (
    <form action={saveSubCategoryAction} className="grid gap-3 rounded-lg border border-line bg-white p-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <div className="flex justify-end sm:col-span-2"><PopupCloseButton /></div>
      {subcategory?.id && <input type="hidden" name="id" value={subcategory.id} />}
      <input type="hidden" name="categoryId" value={categoryId} />
      <label className="block text-xs font-semibold text-slate-700">
        Subcategory name
        <input className="field mt-1.5" name="name" defaultValue={subcategory?.name ?? ""} required />
      </label>
      <button className="button-primary" type="submit">{subcategory ? "Save subcategory" : "Add subcategory"}</button>
    </form>
  );
}
