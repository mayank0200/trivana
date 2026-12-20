"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { AdminShell } from "@/components/AdminShell";

export default function AdminOverviewPage() {
  const { user, currency } = useAppStore();
  const { data } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: () => apiFetch<any>("/admin/overview"),
    enabled: user?.role === "admin",
  });

  const m = data?.metrics;

  return (
    <AdminShell title="Executive Overview">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Total Users", val: m?.total_users ?? "—" },
          { label: "Total Bookings", val: m?.total_bookings ?? "—" },
          { label: "Gross Booking Value", val: m ? formatMoney(m.gross_booking_value_minor, currency) : "—" },
          { label: "Platform Revenue", val: m ? formatMoney(m.platform_revenue_minor, currency) : "—" },
          { label: "Commissions", val: m ? formatMoney(m.total_commissions_minor, currency) : "—" },
          { label: "Active Properties", val: m?.active_properties ?? "—" },
          { label: "Active Vendors", val: m?.active_vendors ?? "—" },
          { label: "Pending Approvals", val: m?.pending_approvals ?? "—" },
          { label: "Cancellation Rate", val: m ? `${m.cancellation_rate_pct}%` : "—" },
          { label: "Pending Refunds", val: m?.refund_requests ?? "—" },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl border border-slate-200 shadow-card p-4">
            <p className="text-[11px] font-semibold text-[#525252]">{k.label}</p>
            <p className="font-heading text-2xl font-extrabold text-[#111111] mt-1">{k.val}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-card p-6">
          <h2 className="font-heading text-lg font-bold text-[#111111] mb-4">Monthly Booking Growth (Illustrative Trend)</h2>
          <div className="flex items-end gap-4 h-48 pt-4">
            {(data?.monthly_growth ?? []).map((pt: any) => (
              <div key={pt.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-bold text-[#EC0101]">{pt.bookings}</span>
                <div
                  className="w-full rounded-t-xl bg-gradient-to-t from-[#EC0101] to-[#DC2626]"
                  style={{ height: `${Math.min(100, (pt.bookings / 320) * 100)}%` }}
                />
                <span className="text-[11px] font-semibold text-[#525252]">{pt.month}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
          <h2 className="font-heading text-lg font-bold text-[#111111] mb-4">Popular Destinations</h2>
          <div className="space-y-3">
            {(data?.popular_destinations ?? []).map((d: any) => (
              <div key={d.name} className="flex justify-between text-[13px] pb-2 border-b border-slate-100">
                <span className="font-bold text-[#111111]">{d.name} <span className="font-normal text-[#525252]">({d.country})</span></span>
                <span className="text-[#EC0101] font-semibold">{d.experiences} exp</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
