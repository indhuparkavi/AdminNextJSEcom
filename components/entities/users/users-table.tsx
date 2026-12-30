import type { ApiRecord } from "@/lib/api";
import { formatDate, getEntityName } from "@/lib/entities";
import { EntityTable } from "../shared/entity-table";
import type { EntityColumn } from "../shared/entity-table";
import { StatusBadge } from "../shared/status-badge";

export type UserRecord = ApiRecord & {
  active?: boolean;
  role?: { id?: string; name?: string };
  profile?: {
    name?: string;
    contact?: string;
    email?: string;
    gender?: string;
    dob?: string;
    gst?: string;
    pan?: string;
    businessType?: string;
  };
  addresses?: Array<{
    id?: string;
    addressType?: "HOME" | "WORK" | "OTHER";
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
    isDefault?: boolean;
  }>;
  addressesCount?: number;
  createdAt?: string;
};

const columns: EntityColumn<UserRecord>[] = [
  {
    key: "profile",
    header: "User",
    cell: (user) => <div><p className="font-semibold text-slate-800">{user.profile?.name || "—"}</p><p className="mt-1 text-[11px] text-slate-400">{user.profile?.contact}</p></div>,
    searchValue: (user) => `${user.profile?.name ?? ""} ${user.profile?.email ?? ""} ${user.profile?.contact ?? ""}`,
  },
  { key: "role", header: "Role", cell: (user) => getEntityName(user.role) || "—", searchValue: (user) => user.role?.name ?? "" },
  { key: "active", header: "Status", cell: (user) => <StatusBadge value={user.active === false ? "Inactive" : "Active"} />, searchValue: (user) => user.active === false ? "inactive" : "active" },
  { key: "createdAt", header: "Created", cell: (user) => formatDate(user.createdAt) },
];

export function UsersTable(props: {
  records: UserRecord[];
  error: string;
  query: string;
  page: number;
  renderCreate: React.ReactNode;
  renderActions: (record: UserRecord) => React.ReactNode;
}) {
  return <EntityTable {...props} columns={columns} entityLabel="users" route="/users" />;
}
