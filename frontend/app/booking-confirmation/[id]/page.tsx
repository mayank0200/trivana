"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Printer } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function BookingConfirmationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { currency } = useAppStore();
  const { data: b, isLoading } = useQuery({
    queryKey: ["booking-confirm", id],
    queryFn: () => apiFetch<any>(`/bookings/${id}`),
  });

  if (isLoading) return <div className="max-w-3xl mx-auto p-12 h-80 bg-slate-200 animate-pulse rounded-3xl m-8" />;
  if (!b) return <div className="max-w-lg mx-auto p-16 text-center text-[#525252]">Booking not found (please ensure you are signed in).</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 pb-20">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-float p-6 sm:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl bg-[#16A34A]/15 text-[#16A34A] flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#16A34A]">Sandbox Booking {b.status}</p>
              <h1 className="font-heading text-2xl font-extrabold text-[#111111]">{b.reference_code}</h1>
            </div>
          </div>
          <button type="button" onClick={() => window.print()} className="px-4 py-2 rounded-xl border border-slate-200 text-[13px] font-semibold inline-flex items-center gap-1.5 no-print">
            <Printer className="w-4 h-4" /> Print Invoice PDF
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-[13px]">
          <div>
            <p className="text-[#525252]">Experience / Stay</p>
            <p className="font-bold text-[#111111]">{b.title}</p>
          </div>
          <div>
            <p className="text-[#525252]">Invoice Number</p>
            <p className="font-mono font-bold text-[#111111]">{b.invoice?.invoice_number || "Pending"}</p>
          </div>
          <div>
            <p className="text-[#525252]">Guests</p>
            <p className="font-bold">{b.guests_count}</p>
          </div>
          <div>
            <p className="text-[#525252]">Dates</p>
            <p className="font-bold">{b.check_in_date || "Flexible"} {b.check_out_date ? `→ ${b.check_out_date}` : ""}</p>
          </div>
        </div>

        <div className="bg-neutral-50 rounded-2xl p-4 space-y-2 text-[13px]">
          {(b.items ?? []).map((it: any) => (
            <div key={it.id} className="flex justify-between">
              <span>{it.title}</span>
              <span className="font-semibold">{formatMoney(it.total_price_minor, currency)}</span>
            </div>
          ))}
          {b.discount_minor > 0 && (
            <div className="flex justify-between text-[#16A34A]">
              <span>Coupon ({b.coupon_code})</span>
              <span>−{formatMoney(b.discount_minor, currency)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#525252]">
            <span>Taxes (12% demo)</span>
            <span>{formatMoney(b.taxes_minor, currency)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-200 font-heading font-extrabold text-[17px] text-[#111111]">
            <span>Total Paid (Sandbox)</span>
            <span className="text-[#EC0101]">{formatMoney(b.total_minor, currency)}</span>
          </div>
        </div>

        {(b.splits ?? []).length > 0 && (
          <div>
            <h2 className="font-heading font-bold text-[#111111] text-[15px] mb-2">Generated Split Payment Links</h2>
            <div className="grid sm:grid-cols-2 gap-2">
              {b.splits.map((s: any) => (
                <div key={s.id} className="p-3 rounded-xl border border-slate-200 text-[12px] flex justify-between">
                  <span className="font-semibold">{s.member_name}</span>
                  <span className="font-bold text-[#EC0101]">{formatMoney(s.amount_minor, currency)} · {s.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3 no-print">
          <Link href="/dashboard/bookings" className="px-5 py-2.5 rounded-xl bg-[#111111] text-white text-[13px] font-bold">View in My Trips</Link>
          <Link href="/" className="px-5 py-2.5 rounded-xl border border-slate-200 text-[13px] font-bold">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
