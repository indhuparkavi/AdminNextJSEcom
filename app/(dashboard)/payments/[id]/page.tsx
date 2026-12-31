import { PaymentFormPage } from "@/components/entities/payments/payment-form-page";

export default function PaymentFormRoute({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <PaymentFormPage params={params} searchParams={searchParams} />;
}
