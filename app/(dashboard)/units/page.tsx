import { UnitsPage as UnitsEntityPage } from "@/components/entities/units/units-page";

export default function UnitsPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <UnitsEntityPage searchParams={searchParams} />;
}
