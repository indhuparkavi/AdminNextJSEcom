import { StockPage as StockEntityPage } from "@/components/entities/stock/stock-page";

export default function StockPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <StockEntityPage searchParams={searchParams} />;
}
