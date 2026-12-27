"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

export function RefreshButton({ label }: { label: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.refresh()}
      aria-label={`Refresh ${label}`}
      title="Refresh"
      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line text-slate-500 hover:bg-slate-50"
    >
      <RefreshCw size={15} />
    </button>
  );
}
