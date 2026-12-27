import { redirect } from "next/navigation";
import type { ApiRecord } from "@/lib/api";
import { getApiToken, getServerCollection } from "@/lib/server-api";
import { OverviewPageClient } from "./overview-page-client";
import type { ResourceKey, Summary } from "./overview-page-client";

const resourceKeys: ResourceKey[] = [
  "products",
  "categories",
  "warehouses",
  "users",
];

export async function OverviewPage() {
  if (!(await getApiToken())) redirect("/login");

  const entries = await Promise.all(resourceKeys.map(async (key) => {
    const result = await getServerCollection<ApiRecord>(`/api/${key}`);
    return [key, {
      count: result.error ? null : result.records.length,
      records: result.records,
      error: result.error,
    }] as const;
  }));
  const initialSummary = Object.fromEntries(entries) as Record<ResourceKey, Summary>;
  const initialUpdated = entries.some(([, summary]) => !summary.error)
    ? new Date().toISOString()
    : null;

  return (
    <OverviewPageClient
      initialSummary={initialSummary}
      initialUpdated={initialUpdated}
    />
  );
}
