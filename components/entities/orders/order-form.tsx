"use client";

import { useState, type ChangeEvent } from "react";
import { useFormStatus } from "react-dom";
import { saveOrderAction } from "@/lib/crud-actions";
import {
  ORDER_TYPES,
  initialOrderStatus,
  isOrderType,
  nextOrderStatuses,
  normalizeOrderStatus,
  type OrderType,
} from "@/lib/order-workflow";
import type { ApiRecord } from "@/lib/api";
import type { UserRecord } from "@/components/entities/users/users-table";
import { PopupCloseButton } from "../shared/popup-close-button";
import type { OrderRecord } from "./orders-table";

type ProductOption = ApiRecord & { name?: string };
type LocationOption = ApiRecord & { name?: string; locationType?: string };

const inputClass = "field mt-1.5";

function OrderSubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button className="button-primary" type="submit" disabled={pending}>
      {pending ? "Syncing..." : isEditing ? "Save order" : "Create order"}
    </button>
  );
}

export function OrderForm({
  order,
  users,
  products,
  locations,
  optionsError,
}: {
  order: OrderRecord | null;
  users: UserRecord[];
  products: ProductOption[];
  locations: LocationOption[];
  optionsError: string;
}) {
  const initialType = (order?.orderType && isOrderType(order.orderType)
    ? order?.orderType
    : "Sales") as OrderType;
  const [orderType, setOrderType] = useState<OrderType>(initialType);
  const initialStatus = normalizeOrderStatus(order?.status || initialOrderStatus(initialType));
  const [status, setStatus] = useState(initialStatus);
  const statusOptions = nextOrderStatuses(orderType, initialStatus).filter(
    (value) => value !== "Paid" || value === initialStatus,
  );
  const fieldProps = (name: string, value: string) => ({
    name,
    defaultValue: value,
  });
  const onTypeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextType = event.target.value as OrderType;
    setOrderType(nextType);
    setStatus(initialOrderStatus(nextType));
  };

  return (
    <form
      action={saveOrderAction}
      className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2"
    >
      <div className="flex items-center justify-between sm:col-span-2">
        <div>
          <h2 className="text-base font-semibold text-ink">
            {order ? `Manage ${order.orderNo || "order"}` : "Create order"}
          </h2>
          <p className="mt-1 text-xs text-muted">
            {order ? "Update order details or record a payment." : "Enter the order details to continue."}
          </p>
        </div>
        <PopupCloseButton />
      </div>
      {order?.id && <input type="hidden" name="id" value={order.id} />}
      {order && (
        <>
          <input type="hidden" name="orderType" value={orderType} />
          <input type="hidden" name="currentStatus" value={initialStatus} />
        </>
      )}
      {optionsError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 sm:col-span-2"
        >
          Some order choices could not be loaded: {optionsError}
        </p>
      )}
      <label className="block text-xs font-semibold text-slate-700">
        Order type
        <select
          className={inputClass}
          name="orderType"
          value={orderType}
          onChange={onTypeChange}
          disabled={Boolean(order)}
          required
        >
          {ORDER_TYPES.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        {orderType === "Sales" || orderType === "Shop" || orderType === "Ecommerce" || orderType === "Warehouse"
          ? "Customer / ordered by"
          : "Operator / ordered by"}
        <select
          className={inputClass}
          name="orderedBy"
          defaultValue={order?.orderedBy || order?.createdBy || ""}
          required
        >
          <option value="" disabled>Select a customer</option>
          {users.map((user) => user.id && (
            <option key={user.id} value={user.id}>
              {user.profile?.name || user.profile?.email || user.id}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Product
        <select
          className={inputClass}
          name="productId"
          defaultValue={order?.productId ?? ""}
          required
        >
          <option value="" disabled>Select a product</option>
          {products.map((product) => product.id && (
            <option key={product.id} value={product.id}>
              {product.name || product.id}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Quantity
        <input
          className={inputClass}
          type="number"
          name="quantity"
          min="1"
          step="1"
          defaultValue={order?.quantity ?? 1}
          required
        />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Price
        <input
          className={inputClass}
          type="number"
          name="price"
          min="1"
          step="1"
          defaultValue={order?.price ?? ""}
          required
        />
      </label>
      <label className="block text-xs font-semibold text-slate-700">
        Status
        <select
          className={inputClass}
          name="status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          required
        >
          {statusOptions.map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
      </label>
      {orderType === "Purchase" && (
        <label className="block text-xs font-semibold text-slate-700">
          Supplier name
          <input
            className={inputClass}
            {...fieldProps("supplierName", order?.supplierName ?? "")}
            required
          />
        </label>
      )}
      {(orderType === "Transfer" || orderType === "Sales" || orderType === "Shop" || orderType === "Ecommerce" || orderType === "Warehouse") && (
        <label className="block text-xs font-semibold text-slate-700">
          {orderType === "Transfer"
            ? "From location / source (optional)"
            : "Fulfillment location (optional)"}
          <select
            className={inputClass}
            name="fromLocationId"
            defaultValue={order?.fromLocationId ?? ""}
          >
            <option value="">Select a location</option>
            {locations.map((location) => location.id && (
              <option key={location.id} value={location.id}>
                {location.name || location.id}
                {location.locationType ? ` (${location.locationType})` : ""}
              </option>
            ))}
          </select>
        </label>
      )}
      {(orderType === "Transfer" || orderType === "Purchase") && (
        <label className="block text-xs font-semibold text-slate-700">
          {orderType === "Transfer"
            ? "To location / destination (optional)"
            : "Destination warehouse (optional)"}
          <select
            className={inputClass}
            name="toLocationId"
            defaultValue={order?.toLocationId ?? ""}
          >
            <option value="">Select a location</option>
            {locations.map((location) => location.id && (
              <option key={location.id} value={location.id}>
                {location.name || location.id}
                {location.locationType ? ` (${location.locationType})` : ""}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <OrderSubmitButton isEditing={Boolean(order)} />
      </div>
    </form>
  );
}
