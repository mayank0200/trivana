"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { AdminShell } from "@/components/AdminShell";

export default function AdminUsersPage() {
  const user = useAppStore((s) => s.user);
  const { data } = useQuery({ queryKey: ["admin-users"], queryFn: () => apiFetch<any>("/admin/users"), enabled: user?.role === "admin" });

  return (
    <AdminShell title="User Management">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 overflow-x-auto">
        <table className="w-full text-[13px] text-left">
          <thead className="text-[11px] uppercase text-[#525252] border-b border-slate-200">
            <tr><th className="py-2 pr-4">Name</th><th className="py-2 pr-4">Email</th><th className="py-2 pr-4">Role</th><th className="py-2 pr-4">City</th><th className="py-2">Points</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(data?.items ?? []).map((u: any) => (
              <tr key={u.id}>
                <td className="py-3 pr-4 font-bold text-[#111111]">{u.full_name}</td>
                <td className="py-3 pr-4 text-[#404040]">{u.email}</td>
                <td className="py-3 pr-4"><span className="px-2 py-0.5 rounded-full bg-[#EC0101]/10 text-[#EC0101] text-[10px] font-bold uppercase">{u.role}</span></td>
                <td className="py-3 pr-4">{u.city}</td>
                <td className="py-3 font-semibold">{u.loyalty_points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
