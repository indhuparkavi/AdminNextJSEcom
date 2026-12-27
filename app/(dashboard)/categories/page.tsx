import { CategoriesPage as CategoriesEntityPage } from "@/components/entities/categories/categories-page";

export default function CategoriesPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <CategoriesEntityPage searchParams={searchParams} />;
}
