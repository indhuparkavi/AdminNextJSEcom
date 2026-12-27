"use client";

import type { FormEvent, ReactNode } from "react";

export function ConfirmActionForm({
  action,
  id,
  message,
  children,
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  message: string;
  children: ReactNode;
}) {
  function confirmSubmit(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(message)) event.preventDefault();
  }

  return (
    <form action={action} onSubmit={confirmSubmit} className="inline">
      <input type="hidden" name="id" value={id} />
      {children}
    </form>
  );
}
