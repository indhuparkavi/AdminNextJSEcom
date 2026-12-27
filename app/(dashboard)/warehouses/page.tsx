import { WarehousesPage as WarehousesEntityPage } from "@/components/entities/warehouses/warehouses-page";

export default function WarehousesPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <WarehousesEntityPage searchParams={searchParams} />;
}
