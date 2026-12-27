import { ProductsPage as ProductsEntityPage } from "@/components/entities/products/products-page";

export default function ProductsPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <ProductsEntityPage searchParams={searchParams} />;
}
