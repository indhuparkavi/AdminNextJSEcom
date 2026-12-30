import { UserDetailPage } from "@/components/entities/users/user-detail-page";

export default function UserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <UserDetailPage params={params} searchParams={searchParams} />;
}
