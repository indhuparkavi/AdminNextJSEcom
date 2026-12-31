"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  BookOpen,
  Box,
  ChevronLeft,
  ChevronRight,
  FileText,
  Grid2X2,
  LayoutDashboard,
  MapPin,
  Menu,
  WalletCards,
  ShoppingCart,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { logoutAction } from "@/lib/auth-actions";

const navigation = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Products", href: "/products", icon: Boxes },
  { label: "Categories", href: "/categories", icon: Grid2X2 },
  { label: "Warehouses", href: "/warehouses", icon: MapPin },
  { label: "Stock", href: "/stock", icon: Box },
  { label: "Orders", href: "/orders", icon: ShoppingCart },
  { label: "Invoices", href: "/invoices", icon: FileText },
  { label: "Payments", href: "/payments", icon: WalletCards },
  { label: "Ledger", href: "/ledger", icon: BookOpen },
  { label: "Units", href: "/units", icon: Box },
  { label: "Users", href: "/users", icon: Users },
];

const subscribeToPathname = () => () => {};

export function DashboardShell({ children, tokenExpiresAt }: {
  children: ReactNode;
  tokenExpiresAt: number | null;
}) {
  const currentPathname = usePathname();
  const pathname = useSyncExternalStore(
    subscribeToPathname,
    () => currentPathname,
    () => null,
  );
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (tokenExpiresAt === null) return;

    let timeout: number;
    const checkExpiration = () => {
      const remaining = tokenExpiresAt - Date.now();
      if (remaining <= 0) {
        void logoutAction();
        return;
      }

      timeout = window.setTimeout(
        checkExpiration,
        Math.min(remaining, 2_147_000_000),
      );
    };

    checkExpiration();
    return () => window.clearTimeout(timeout);
  }, [tokenExpiresAt]);

  const isCollapsed = collapsed && !mobileOpen;
  const sidebar = (
    <aside
      className={`flex h-full flex-col border-r border-white/10 bg-ink text-white transition-[width] duration-200 ${
        isCollapsed ? "w-[76px]" : "w-[252px]"
      }`}
    >
      <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-5">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-500 text-white">
          <Boxes size={19} strokeWidth={2.4} />
        </div>
        {!isCollapsed && (
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold tracking-tight">Northstar</p>
            <p className="text-[11px] font-medium text-slate-400">COMMERCE ADMIN</p>
          </div>
        )}
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="ml-auto rounded-md p-1.5 text-slate-400 hover:bg-white/10 md:hidden"
        >
          <X size={18} />
        </button>
      </div>

      <div className="px-3 pt-7">
        {!isCollapsed && (
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Workspace
          </p>
        )}
        <nav className="space-y-1" aria-label="Main navigation">
          {navigation.map(({ label, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                title={isCollapsed ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={`group flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-blue-500/15 text-white"
                    : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <Icon
                  size={18}
                  strokeWidth={active ? 2.2 : 1.8}
                  className={active ? "text-blue-300" : "text-slate-400 group-hover:text-white"}
                />
                {!isCollapsed && <span>{label}</span>}
                {active && !isCollapsed && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-400" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-3">
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          className="hidden h-10 w-full items-center justify-center gap-2 rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white md:flex"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          {!isCollapsed && <span className="text-xs">Collapse sidebar</span>}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-canvas">
      <div className="fixed inset-y-0 left-0 z-30 hidden md:block">{sidebar}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            className="absolute inset-0 bg-slate-950/45"
            aria-label="Close navigation overlay"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-[min(84vw,300px)] shadow-2xl">
            {sidebar}
          </div>
        </div>
      )}

      <div
        className={`min-h-screen transition-[padding] duration-200 ${
          collapsed ? "md:pl-[76px]" : "md:pl-[252px]"
        }`}
      >
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            >
              <Menu size={20} />
            </button>
            <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">
              <span>Workspace</span>
              <span>/</span>
              <span className="font-medium capitalize text-slate-700">
                {pathname === null ? "" : pathname === "/" ? "Overview" : pathname.slice(1)}
              </span>
            </div>
            <span className="text-sm font-semibold text-ink sm:hidden">
              {pathname === null ? "" : pathname === "/" ? "Overview" : pathname.slice(1)}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <form action={logoutAction}>
              <button type="submit" className="flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50">
                Sign out
              </button>
            </form>
            <div className="hidden h-8 w-px bg-line sm:block" />
            <div className="grid h-9 w-9 place-items-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
              AD
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-7 sm:py-9">
          {children}
        </main>
      </div>

    </div>
  );
}
