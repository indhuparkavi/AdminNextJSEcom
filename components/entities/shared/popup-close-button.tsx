"use client";

import { X } from "lucide-react";

export function PopupCloseButton() {
  return (
    <button
      type="button"
      aria-label="Close popup"
      title="Close"
      onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
      className="grid h-8 w-8 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
    >
      <X aria-hidden="true" size={16} />
    </button>
  );
}
