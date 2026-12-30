export type EntityId = string;

export type ApiEntity = {
  id?: EntityId;
  [key: string]: unknown;
};

export type ApiEnvelope<T> = {
  data?: T;
  message?: string;
  statusCode?: number;
};

export function getEntityName(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "name" in value) {
    const name = (value as { name?: unknown }).name;
    if (typeof name === "string") return name;
  }
  return "";
}

export function formatDate(value: unknown): string {
  if (typeof value !== "string" && !(value instanceof Date)) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", { timeZone: "UTC" });
}
