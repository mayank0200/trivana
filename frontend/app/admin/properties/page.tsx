"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { AdminShell } from "@/components/AdminShell";

export default function AdminPropertiesPage() {
  const qc = useQueryClient();
  const { user, currency } = useAppStore();
  const { data } = useQuery({ queryKey: ["admin-properties"], queryFn: () => apiFetch<any>("/admin/properties"), enabled: user?.role === "admin" });

  async function setStatus(id: number, status: "approved" | "rejected") {
    await apiFetch(`/admin/properties/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
    qc.invalidateQueries({ queryKey: ["admin-properties"] });
  }

  return (
    <AdminShell title="Property Approvals & Inventory">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 overflow-x-auto">
        <table className="w-full text-[13px] text-left">
          <thead className="text-[11px] uppercase text-[#525252] border-b border-slate-200">
            <tr><th className="py-2 pr-4">Property</th><th className="py-2 pr-4">City</th><th className="py-2 pr-4">Rate</th><th className="py-2 pr-4">Status</th><th className="py-2">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(data?.items ?? []).map((p: any) => (
              <tr key={p.id}>
                <td className="py-3 pr-4 font-bold text-[#111111]">{p.name}</td>
                <td className="py-3 pr-4">{p.city}</td>
                <td className="py-3 pr-4">{formatMoney(p.price_per_night_minor, currency)}</td>
                <td className="py-3 pr-4"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${p.verification_status === "approved" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{p.verification_status}</span></td>
                <td className="py-3 flex gap-1.5">
                  <button type="button" onClick={() => setStatus(p.id, "approved")} className="px-2.5 py-1 rounded-lg bg-[#16A34A] text-white text-[11px] font-bold">Approve</button>
                  <button type="button" onClick={() => setStatus(p.id, "rejected")} className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 text-[11px] font-bold">Reject</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
