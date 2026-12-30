import Link from "next/link";
import type { ReactNode } from "react";
import type { ApiRecord } from "@/lib/api";
import { RefreshButton } from "./refresh-button";

export type EntityColumn<T extends ApiRecord> = {
  key: string;
  header: string;
  cell: (record: T) => ReactNode;
  searchValue?: (record: T) => string;
};

const PAGE_SIZE = 10;

function pageHref(route: string, query: string, page: number): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  params.set("page", String(page));
  return `${route}?${params.toString()}`;
}

export function EntityTable<T extends ApiRecord>({
  records,
  columns,
  error,
  entityLabel,
  route,
  query,
  page,
  renderActions,
  renderCreate,
}: {
  records: T[];
  columns: EntityColumn<T>[];
  error: string;
  entityLabel: string;
  route: string;
  query: string;
  page: number;
  renderActions?: (record: T) => ReactNode;
  renderCreate?: ReactNode;
}) {
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? records.filter((record) =>
        columns
          .map((column) => column.searchValue?.(record) ?? "")
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : records;
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), pageCount);
  const start = filtered.length ? (currentPage - 1) * PAGE_SIZE : 0;
  const visible = filtered.slice(start, start + PAGE_SIZE);
  const hasActions = Boolean(renderActions);

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-white shadow-panel">
      <div className="flex flex-col gap-3 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-ink">All {entityLabel}</h2>
        </div>
        <div className="flex items-center gap-2">
          <form action={route} method="get" className="flex flex-1 items-center gap-2 sm:flex-none">
            <label className="relative block flex-1 sm:w-[260px] sm:flex-none">
              <span className="sr-only">Search {entityLabel}</span>
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder={`Search ${entityLabel}...`}
                className="field h-9 pl-3 pr-3 text-xs"
              />
            </label>
            <button type="submit" className="button-secondary h-9">Search</button>
          </form>
          <RefreshButton label={entityLabel} />
          {renderCreate && (
            <details className="relative">
              <summary className="button-primary h-9 cursor-pointer list-none">
                Add
              </summary>
              <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
                <div className="max-h-[90vh] w-[min(620px,100%)] overflow-y-auto rounded-xl border border-line bg-white p-4 shadow-xl">
                  {renderCreate}
                </div>
              </div>
            </details>
          )}
        </div>
      </div>

      {error ? (
        <div className="px-5 py-12">
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-800">
            {error}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-line bg-slate-50/70">
                  {columns.map((column) => (
                    <th key={column.key} scope="col" className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                      {column.header}
                    </th>
                  ))}
                  {hasActions && (
                    <th scope="col" className="px-5 py-3 text-right text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.length ? visible.map((record, index) => (
                  <tr key={record.id ?? index} className="align-top hover:bg-slate-50/60">
                    {columns.map((column) => (
                      <td key={column.key} className="max-w-[320px] px-5 py-4 text-xs text-slate-600">
                        {column.cell(record)}
                      </td>
                    ))}
                    {hasActions && (
                      <td className="px-5 py-3 text-right">
                        {renderActions?.(record)}
                      </td>
                    )}
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={columns.length + (hasActions ? 1 : 0)} className="px-5 py-14 text-center">
                      <p className="text-sm font-medium text-slate-700">
                        {query ? "No matching records" : `No ${entityLabel} returned by the API`}
                      </p>
                      {query && <p className="mt-1 text-xs text-muted">Try another search term.</p>}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-line px-5 py-3.5">
            <p className="text-xs text-muted">
              Showing {filtered.length ? start + 1 : 0}–{Math.min(start + PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <Link
                aria-disabled={currentPage <= 1}
                tabIndex={currentPage <= 1 ? -1 : undefined}
                href={pageHref(route, query, Math.max(1, currentPage - 1))}
                className={`grid h-8 w-8 place-items-center rounded-md border border-line text-slate-500 ${currentPage <= 1 ? "pointer-events-none opacity-40" : ""}`}
                aria-label="Previous page"
              >
                ‹
              </Link>
              <span className="min-w-[72px] text-center text-xs text-slate-600">Page {currentPage} of {pageCount}</span>
              <Link
                aria-disabled={currentPage >= pageCount}
                tabIndex={currentPage >= pageCount ? -1 : undefined}
                href={pageHref(route, query, Math.min(pageCount, currentPage + 1))}
                className={`grid h-8 w-8 place-items-center rounded-md border border-line text-slate-500 ${currentPage >= pageCount ? "pointer-events-none opacity-40" : ""}`}
                aria-label="Next page"
              >
                ›
              </Link>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
