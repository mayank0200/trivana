"use client";

import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function VendorDashboardPage() {
  const qc = useQueryClient();
  const { user, currency } = useAppStore();
  const { data } = useQuery({
    queryKey: ["vendor-dashboard", user?.id],
    queryFn: () => apiFetch<any>("/vendor/dashboard"),
    enabled: !!user && (user.role === "vendor" || user.role === "admin"),
  });

  if (!user || (user.role !== "vendor" && user.role !== "admin")) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-3">
        <h1 className="font-heading text-2xl font-extrabold text-[#111111]">Vendor Portal Access Required</h1>
        <p className="text-[13px] text-[#525252]">Demo login: vendor@trivana.demo / Trivana@123</p>
        <Link href="/login" className="inline-block px-6 py-2.5 rounded-full bg-[#EC0101] text-white font-bold">Sign In</Link>
      </div>
    );
  }

  async function respond(quoteId: number, status: "accepted" | "rejected") {
    await apiFetch(`/vendor/quotations/${quoteId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    qc.invalidateQueries({ queryKey: ["vendor-dashboard", user?.id] });
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-5 py-8 pb-20 space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-extrabold text-[#111111]">Event Vendor Dashboard</h1>
        <p className="text-[13px] text-[#525252]">{data?.vendor?.business_name} · {data?.vendor?.category} · {data?.vendor?.city} · Rating ★ {data?.vendor?.rating}</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h2 className="font-heading text-lg font-bold text-[#111111] mb-4">Quotation Leads</h2>
        {(data?.leads ?? []).length === 0 ? (
          <p className="text-[13px] text-[#525252]">No quotation leads yet. Submit one from the 8-Step Party Planner to see it here live!</p>
        ) : (
          <div className="space-y-3">
            {data.leads.map((q: any) => (
              <div key={q.id} className="p-4 rounded-xl bg-neutral-50 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-[14px] text-[#111111]">{q.title}</p>
                  <p className="text-[12px] text-[#525252]">{q.notes}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-[#EC0101] mr-2">{formatMoney(q.quoted_amount_minor, currency)}</span>
                  {q.status === "pending" ? (
                    <>
                      <button type="button" onClick={() => respond(q.id, "accepted")} className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-[12px] font-bold">Accept</button>
                      <button type="button" onClick={() => respond(q.id, "rejected")} className="px-3 py-1.5 rounded-lg bg-rose-100 text-rose-700 text-[12px] font-bold">Reject</button>
                    </>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-white text-[11px] font-bold uppercase">{q.status}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
