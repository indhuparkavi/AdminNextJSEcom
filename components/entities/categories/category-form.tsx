import { saveCategoryAction } from "@/lib/crud-actions";
import { PopupCloseButton } from "../shared/popup-close-button";
import type { CategoryRecord } from "./categories-table";

export function CategoryForm({
  category,
  id,
}: {
  category: CategoryRecord | null;
  id?: string;
}) {
  return (
    <form action={saveCategoryAction} className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-[1fr_auto] sm:items-end">
      <div className="flex justify-end sm:col-span-2"><PopupCloseButton /></div>
      {id && <input type="hidden" name="id" value={id} />}
      <label className="block text-xs font-semibold text-slate-700">
        Name
        <input className="field mt-1.5" name="name" defaultValue={category?.name ?? ""} required />
      </label>
      <button className="button-primary" type="submit">{category ? "Save category" : "Create category"}</button>
    </form>
  );
}
