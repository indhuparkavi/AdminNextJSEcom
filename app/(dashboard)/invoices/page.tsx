import { InvoicesPage } from "@/components/entities/invoices/invoices-page";

export default function InvoicesRoute({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <InvoicesPage searchParams={searchParams} />;
}
