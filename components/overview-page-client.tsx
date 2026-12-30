"use client";

import Link from "next/link";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CircleAlert,
  Grid2X2,
  MapPin,
  RefreshCw,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { ApiRecord } from "@/lib/api";
import { readApiCollection } from "@/lib/api-actions";

export type ResourceKey = "products" | "categories" | "warehouses" | "users";

const summaryItems: {
  key: ResourceKey;
  title: string;
  note: string;
  icon: typeof Boxes;
}[] = [
  {
    key: "products",
    title: "Products",
    note: "In your product catalog",
    icon: Boxes,
  },
  {
    key: "categories",
    title: "Categories",
    note: "Organizing your catalog",
    icon: Grid2X2,
  },
  {
    key: "warehouses",
    title: "Warehouses",
    note: "Across all locations",
    icon: MapPin,
  },
  { key: "users", title: "Users", note: "With workspace access", icon: Users },
];

export type Summary = {
  count: number | null;
  records: ApiRecord[];
  error: string;
};

export function OverviewPageClient({
  initialSummary,
  initialUpdated,
}: {
  initialSummary: Record<ResourceKey, Summary>;
  initialUpdated: string | null;
}) {
  const [summary, setSummary] = useState(initialSummary);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(
    initialUpdated ? new Date(initialUpdated) : null,
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    const results = await Promise.all(
      summaryItems.map(async ({ key }) => {
        const result = await readApiCollection(`/api/${key}`);
        return [
          key,
          result.ok
            ? { count: result.data.length, records: result.data, error: "" }
            : { count: null, records: [], error: result.error },
        ] as const;
      }),
    );
    setSummary((current) => ({ ...current, ...Object.fromEntries(results) }));
    setLastUpdated(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => void refresh(), 30_000);
    return () => window.clearInterval(interval);
  }, [refresh]);

  const recentProducts = [...summary.products.records]
    .sort((left, right) => {
      const leftDate = left.createdAt
        ? new Date(String(left.createdAt)).getTime()
        : 0;
      const rightDate = right.createdAt
        ? new Date(String(right.createdAt)).getTime()
        : 0;
      return rightDate - leftDate;
    })
    .slice(0, 5);

  return (
    <>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-blue-700">
            Store operations
          </p>
          <h1 className="text-[26px] font-semibold tracking-tight text-ink">
            Good to see you
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Here’s what’s happening across your commerce workspace.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {lastUpdated && (
            <span className="text-[11px] text-slate-400">
              Updated{" "}
              {lastUpdated.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "UTC",
              })}
            </span>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={() => void refresh()}
            className="button-secondary h-9"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      <section
        className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Live workspace totals"
      >
        {summaryItems.map(({ key, title, note, icon: Icon }) => {
          const item = summary[key];
          return (
            <Link
              key={key}
              href={`/${key}`}
              className="group rounded-xl border border-line bg-white p-5 shadow-panel transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon size={18} />
                </div>
                {item.error ? (
                  <CircleAlert size={16} className="text-amber-500" />
                ) : (
                  <ArrowUpRight
                    size={16}
                    className="text-slate-300 transition group-hover:text-blue-600"
                  />
                )}
              </div>
              <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.08em] text-slate-500">
                {title}
              </p>
              <p className="mt-1 text-[27px] font-semibold tracking-tight text-ink">
                {loading && item.count === null ? (
                  <span className="inline-block h-8 w-12 animate-pulse rounded bg-slate-100 align-middle" />
                ) : item.count === null ? (
                  "—"
                ) : (
                  item.count.toLocaleString("en-US")
                )}
              </p>
              <p className="mt-1 text-xs text-muted">
                {item.error ? "API data unavailable" : note}
              </p>
              {item.error && (
                <p
                  title={item.error}
                  className="mt-2 truncate text-[10px] text-amber-700"
                >
                  {item.error}
                </p>
              )}
            </Link>
          );
        })}
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.8fr)]">
        <section className="overflow-hidden rounded-xl border border-line bg-white shadow-panel">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Recently added products
              </h2>
              <p className="mt-1 text-xs text-muted">
                Latest records from your catalog
              </p>
            </div>
            <Link
              href="/products"
              className="flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {summary.products.error ? (
            <div className="flex items-start gap-3 px-5 py-8">
              <CircleAlert
                size={17}
                className="mt-0.5 shrink-0 text-amber-600"
              />
              <div>
                <p className="text-sm font-medium text-slate-700">
                  Couldn’t load product activity
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {summary.products.error}
                </p>
              </div>
            </div>
          ) : recentProducts.length ? (
            <div className="divide-y divide-line">
              {recentProducts.map((product, index) => (
                <div
                  key={product.id ?? index}
                  className="flex items-center gap-3 px-5 py-3.5"
                >
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-50 text-slate-500">
                    <Boxes size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-800">
                      {String(product.name ?? "Untitled product")}
                    </p>
                    <p className="mt-1 truncate text-[11px] text-slate-400">
                      {product.description
                        ? String(product.description)
                        : "No description"}
                    </p>
                  </div>
                  <span className="hidden shrink-0 text-[10px] text-slate-400 sm:inline">
                    {product.createdAt
                      ? new Date(String(product.createdAt)).toLocaleDateString("en-US", { timeZone: "UTC" })
                      : "—"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-10 text-center">
              {loading ? (
                <p className="text-xs text-muted">Loading catalog data…</p>
              ) : (
                <>
                  <p className="text-sm font-medium text-slate-700">
                    No products yet
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Your new catalog items will appear here.
                  </p>
                </>
              )}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-line bg-white p-5 shadow-panel">
          <div className="mb-4 flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
              <Activity size={16} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-ink">Quick actions</h2>
              <p className="text-[11px] text-muted">
                Jump into common workflows
              </p>
            </div>
          </div>
          <div className="divide-y divide-line">
            {[
              { label: "Add a product", href: "/products", icon: Boxes },
              {
                label: "Create a category",
                href: "/categories",
                icon: Grid2X2,
              },
              {
                label: "Register a warehouse",
                href: "/warehouses",
                icon: MapPin,
              },
              { label: "Manage team members", href: "/users", icon: Users },
            ].map(({ label, href, icon: Icon }, index) => (
              <Link
                key={label}
                href={href}
                className="flex items-center gap-3 py-3.5 text-xs font-medium text-slate-700 transition hover:text-blue-700"
              >
                <Icon size={15} className="text-slate-400" />
                <span className="flex-1">{label}</span>
                {index % 2 === 0 ? (
                  <ArrowUpRight size={14} className="text-slate-300" />
                ) : (
                  <ArrowDownRight size={14} className="text-slate-300" />
                )}
              </Link>
            ))}
          </div>
          <div className="mt-4 rounded-lg bg-slate-50 px-3.5 py-3">
            <p className="text-[11px] leading-relaxed text-slate-500">
              Data syncs with your API every 30 seconds. Use the refresh control
              to check for updates now.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
