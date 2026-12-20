"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { AdminShell } from "@/components/AdminShell";

export default function AdminBookingsPage() {
  const { user, currency } = useAppStore();
  const { data } = useQuery({ queryKey: ["admin-bookings"], queryFn: () => apiFetch<any>("/admin/bookings"), enabled: user?.role === "admin" });

  return (
    <AdminShell title="Booking Management">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 overflow-x-auto">
        <table className="w-full text-[13px] text-left">
          <thead className="text-[11px] uppercase text-[#525252] border-b border-slate-200">
            <tr><th className="py-2 pr-4">Reference</th><th className="py-2 pr-4">Title</th><th className="py-2 pr-4">Type</th><th className="py-2 pr-4">Total</th><th className="py-2">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(data?.items ?? []).map((b: any) => (
              <tr key={b.id}>
                <td className="py-3 pr-4 font-mono font-bold text-[#EC0101]">{b.reference_code}</td>
                <td className="py-3 pr-4 font-semibold text-[#111111]">{b.title}</td>
                <td className="py-3 pr-4 capitalize">{b.booking_type}</td>
                <td className="py-3 pr-4 font-bold">{formatMoney(b.total_minor, currency)}</td>
                <td className="py-3"><span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold uppercase">{b.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
