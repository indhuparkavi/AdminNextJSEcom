export const PURCHASE_ORDER_STATUSES = [
  "Draft",
  "Pending",
  "Confirmed",
  "Billing",
  "Paid",
  "Processing",
  "Delivered",
  "Completed",
  "Cancelled",
] as const;

export const SALES_ORDER_STATUSES = [
  "Pending Payment",
  "Pending Confirmation",
  "Paid",
  "Failed",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Completed",
  "Cancelled",
] as const;

export const TRANSFER_ORDER_STATUSES = [
  "Draft",
  "Pending",
  "Approved",
  "In Transit",
  "Partially Received",
  "Received",
  "Completed",
  "Cancelled",
] as const;

export const ORDER_STATUSES = [
  ...new Set([
    ...PURCHASE_ORDER_STATUSES,
    ...SALES_ORDER_STATUSES,
    ...TRANSFER_ORDER_STATUSES,
  ]),
] as const;

export type OrderType =
  | "Purchase"
  | "Transfer"
  | "Sales"
  | "Warehouse"
  | "Shop"
  | "Ecommerce";

export const ORDER_TYPES: OrderType[] = [
  "Purchase",
  "Transfer",
  "Sales",
  "Warehouse",
  "Shop",
  "Ecommerce",
];

export function isOrderType(value: string): value is OrderType {
  return ORDER_TYPES.some((type) => type === value);
}

export function normalizeOrderStatus(status: string): string {
  const value = status.trim().replace(/[_-]+/g, " ").toLowerCase();
  const aliases: Record<string, string> = {
    draft: "Draft",
    pending: "Pending",
    "pending payment": "Pending Payment",
    "pending confirmation": "Pending Confirmation",
    approved: "Approved",
    paid: "Paid",
    failed: "Failed",
    confirmed: "Confirmed",
    processing: "Processing",
    "in transit": "In Transit",
    shipped: "Shipped",
    "partially received": "Partially Received",
    received: "Received",
    delivered: "Delivered",
    completed: "Completed",
    billing: "Billing",
    cancelled: "Cancelled",
  };
  return aliases[value] || status;
}

export function statusesForOrderType(orderType: string): readonly string[] {
  if (orderType === "Purchase") return PURCHASE_ORDER_STATUSES;
  if (orderType === "Transfer") return TRANSFER_ORDER_STATUSES;
  if (["Sales", "Warehouse", "Shop", "Ecommerce"].includes(orderType)) {
    return SALES_ORDER_STATUSES;
  }
  return [];
}

export function isOrderStatus(orderType: string, status: string): boolean {
  return isOrderType(orderType) && statusesForOrderType(orderType).includes(status);
}

export function initialOrderStatus(orderType: string = "Sales"): string {
  if (orderType === "Purchase") return "Draft";
  if (orderType === "Transfer") return "Draft";
  return "Pending Payment";
}

export function nextOrderStatuses(orderType: string, currentStatus: string): readonly string[] {
  if (!currentStatus) return [initialOrderStatus(orderType)];
  const statuses = statusesForOrderType(orderType);
  const index = statuses.indexOf(currentStatus);
  if (index === -1) return [initialOrderStatus(orderType)];

  const terminal = statuses[statuses.length - 2];
  if (currentStatus === terminal || currentStatus === "Completed" || currentStatus === "Cancelled") {
    return [currentStatus];
  }

  const branches: Record<string, readonly string[]> = {
    "Pending Payment": ["Pending Payment", "Pending Confirmation", "Cancelled"],
    "Pending Confirmation": ["Pending Confirmation", "Confirmed", "Failed", "Cancelled"],
    "Paid": ["Paid", "Confirmed", "Cancelled"],
    "Billing": ["Billing", "Cancelled"],
  };
  if (branches[currentStatus]) return branches[currentStatus];

  const next = statuses[index + 1];
  return next ? [currentStatus, next, "Cancelled"] : [currentStatus];
}
