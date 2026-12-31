"use client";

import { saveStockAction } from "@/lib/crud-actions";
import type { ApiRecord } from "@/lib/api";
import { PopupCloseButton } from "../shared/popup-close-button";
import type { StockRecord } from "./stock-table";

export function StockForm({
  stock,
  products,
  locations,
  optionsError,
}: {
  stock: StockRecord | null;
  products: ApiRecord[];
  locations: ApiRecord[];
  optionsError: string;
}) {
  return (
    <form action={saveStockAction} className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2">
      <div className="flex items-center justify-between sm:col-span-2">
        <div>
          <h2 className="text-base font-semibold text-ink">{stock ? "Update stock" : "Create stock"}</h2>
          <p className="mt-1 text-xs text-muted">Set stock quantities for a product at a location.</p>
        </div>
        <PopupCloseButton />
      </div>
      {stock?.id && <input type="hidden" name="id" value={stock.id} />}
      {optionsError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 sm:col-span-2">
          Stock choices could not be loaded: {optionsError}
        </p>
      )}
      <label className="block text-xs font-semibold text-slate-700">
        Product
        <select className="field mt-1.5" name="productId" defaultValue={stock?.productId ?? ""} disabled={Boolean(stock)} required>
          <option value="" disabled>Select a product</option>
          {products.map((product) => (
            <option key={String(product.id)} value={String(product.id)}>
              {typeof product.name === "string" ? product.name : String(product.id)}
            </option>
          ))}
        </select>
      </label>
      {stock?.productId && <input type="hidden" name="productId" value={stock.productId} />}
      <label className="block text-xs font-semibold text-slate-700">
        Location
        <select className="field mt-1.5" name="locationId" defaultValue={stock?.locationId ?? ""} required>
          <option value="" disabled>Select a location</option>
          {locations.map((location) => (
            <option key={String(location.id)} value={String(location.id)}>
              {typeof location.name === "string" ? location.name : String(location.id)}
              {typeof location.locationType === "string" ? ` (${location.locationType})` : ""}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Status
        <select className="field mt-1.5" name="status" defaultValue={stock?.status ?? "Active"} required>
          {["Active", "InActive", "Maintenance", "Full", "Reserved"].map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Total quantity
        <input className="field mt-1.5" type="number" name="quantityTotal" min="0" step="0.01" defaultValue={stock?.quantityTotal ?? ""} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Available quantity
        <input className="field mt-1.5" type="number" name="quantityAvailable" min="0" step="0.01" defaultValue={stock?.quantityAvailable ?? ""} required />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Reserved quantity
        <input className="field mt-1.5" type="number" name="quantityReserved" min="0" step="0.01" defaultValue={stock?.quantityReserved ?? 0} />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Ordered quantity
        <input className="field mt-1.5" type="number" name="quantityOrdered" min="0" step="0.01" defaultValue={stock?.quantityOrdered ?? 0} />
      </label>
      <div className="sm:col-span-2">
        <button className="button-primary" type="submit">{stock ? "Save stock" : "Create stock"}</button>
      </div>
    </form>
  );
}
