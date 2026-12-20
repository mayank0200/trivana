"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { AdminShell } from "@/components/AdminShell";

export default function AdminPaymentsPage() {
  const qc = useQueryClient();
  const { user, currency } = useAppStore();
  const { data } = useQuery({ queryKey: ["admin-payments"], queryFn: () => apiFetch<any>("/admin/payments"), enabled: user?.role === "admin" });

  async function processRefund(id: number) {
    await apiFetch(`/admin/refunds/${id}/process`, { method: "POST" });
    qc.invalidateQueries({ queryKey: ["admin-payments"] });
  }

  return (
    <AdminShell title="Refunds, Coupons & Audit Logs">
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 space-y-3">
          <h2 className="font-heading font-bold text-[#111111]">Refund Requests</h2>
          {(data?.refunds ?? []).length === 0 ? <p className="text-[13px] text-[#525252]">No refund requests.</p> : data.refunds.map((r: any) => (
            <div key={r.id} className="p-3 rounded-xl bg-neutral-50 flex items-center justify-between text-[13px]">
              <div>
                <p className="font-bold">Booking #{r.booking_id} · {formatMoney(r.amount_minor, currency)}</p>
                <p className="text-[11px] text-[#525252]">{r.reason}</p>
              </div>
              {r.status === "pending" ? (
                <button type="button" onClick={() => processRefund(r.id)} className="px-3 py-1.5 rounded-lg bg-[#EC0101] text-white text-[11px] font-bold">Process</button>
              ) : (
                <span className="text-[11px] font-bold uppercase text-[#16A34A]">{r.status}</span>
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 space-y-2">
          <h2 className="font-heading font-bold text-[#111111] mb-2">Recent Audit Logs</h2>
          {(data?.audit_logs ?? []).slice(0, 10).map((l: any) => (
            <div key={l.id} className="flex justify-between text-[12px] py-1.5 border-b border-slate-100">
              <span className="font-mono font-bold text-[#111111]">{l.action}</span>
              <span className="text-[#525252]">{l.entity_type} #{l.entity_id}</span>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
