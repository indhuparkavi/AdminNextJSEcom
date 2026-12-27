import { UsersPage as UsersEntityPage } from "@/components/entities/users/users-page";

export default function UsersPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <UsersEntityPage searchParams={searchParams} />;
}
