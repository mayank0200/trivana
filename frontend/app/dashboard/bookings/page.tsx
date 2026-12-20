"use client";

import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function MyBookingsPage() {
  const qc = useQueryClient();
  const { user, currency } = useAppStore();
  const { data } = useQuery({
    queryKey: ["my-bookings", user?.id],
    queryFn: () => apiFetch<any>("/bookings/mine"),
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-3">
        <h1 className="font-heading text-2xl font-extrabold text-[#111111]">Sign in to view your trips</h1>
        <Link href="/login" className="inline-block px-6 py-2.5 rounded-full bg-[#EC0101] text-white font-bold">Login</Link>
      </div>
    );
  }

  async function cancelBooking(id: number) {
    await apiFetch(`/bookings/${id}/cancel`, {
      method: "POST",
      body: JSON.stringify({ reason: "Cancelled by customer from dashboard" }),
    });
    qc.invalidateQueries({ queryKey: ["my-bookings", user?.id] });
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-5 py-8 pb-20 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-extrabold text-[#111111]">My Trips & Bookings</h1>
        <Link href="/dashboard" className="text-[13px] font-semibold text-[#EC0101]">← Dashboard</Link>
      </div>
      <div className="space-y-4">
        {(data?.items ?? []).map((b: any) => (
          <div key={b.id} className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-[12px] font-bold text-[#EC0101]">{b.reference_code}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-[#111111]">{b.status}</span>
                {b.is_demo_booking && <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full font-semibold">DEMO</span>}
              </div>
              <p className="font-heading text-lg font-bold text-[#111111]">{b.title}</p>
              <p className="text-[12px] text-[#525252]">{b.guests_count} guests · {b.check_in_date || "Flexible"}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-heading font-extrabold text-lg text-[#111111]">{formatMoney(b.total_minor, currency)}</p>
                <p className="text-[11px] text-[#525252]">Paid: {formatMoney(b.paid_minor, currency)}</p>
              </div>
              <Link href={`/booking-confirmation/${b.id}`} className="px-3.5 py-2 rounded-xl border border-slate-200 text-[12px] font-semibold">Invoice</Link>
              {!["cancelled", "refunded", "refund_pending"].includes(b.status) && (
                <button type="button" onClick={() => cancelBooking(b.id)} className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 text-[12px] font-semibold hover:bg-rose-100">
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
