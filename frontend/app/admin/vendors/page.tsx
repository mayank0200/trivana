"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { AdminShell } from "@/components/AdminShell";

export default function AdminVendorsPage() {
  const qc = useQueryClient();
  const { user, currency } = useAppStore();
  const { data } = useQuery({ queryKey: ["admin-vendors"], queryFn: () => apiFetch<any>("/admin/vendors"), enabled: user?.role === "admin" });

  async function setStatus(id: number, status: "approved" | "rejected") {
    await apiFetch(`/admin/vendors/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
    qc.invalidateQueries({ queryKey: ["admin-vendors"] });
  }

  return (
    <AdminShell title="Event Vendor Approvals">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 overflow-x-auto">
        <table className="w-full text-[13px] text-left">
          <thead className="text-[11px] uppercase text-[#525252] border-b border-slate-200">
            <tr><th className="py-2 pr-4">Vendor</th><th className="py-2 pr-4">Category</th><th className="py-2 pr-4">City</th><th className="py-2 pr-4">From</th><th className="py-2 pr-4">Status</th><th className="py-2">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(data?.items ?? []).map((v: any) => (
              <tr key={v.id}>
                <td className="py-3 pr-4 font-bold text-[#111111]">{v.business_name}</td>
                <td className="py-3 pr-4 capitalize">{v.category.replace("_", " ")}</td>
                <td className="py-3 pr-4">{v.city}</td>
                <td className="py-3 pr-4">{formatMoney(v.starting_price_minor, currency)}</td>
                <td className="py-3 pr-4"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${v.verification_status === "approved" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{v.verification_status}</span></td>
                <td className="py-3 flex gap-1.5">
                  <button type="button" onClick={() => setStatus(v.id, "approved")} className="px-2.5 py-1 rounded-lg bg-[#16A34A] text-white text-[11px] font-bold">Approve</button>
                  <button type="button" onClick={() => setStatus(v.id, "rejected")} className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 text-[11px] font-bold">Reject</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
