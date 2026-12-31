import { OrdersPage as OrdersEntityPage } from "@/components/entities/orders/orders-page";

export default function OrdersPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <OrdersEntityPage searchParams={searchParams} />;
}
