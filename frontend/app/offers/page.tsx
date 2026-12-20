"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Tag } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { SafeImage } from "@/components/SafeImage";

export default function OffersPage() {
  const { currency } = useAppStore();
  const [copied, setCopied] = useState("");
  const { data } = useQuery({ queryKey: ["offers-page"], queryFn: () => apiFetch<any>("/offers") });

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-5 py-10 pb-20 space-y-10">
      <div>
        <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold">DEMO OFFERS · DEVELOPMENT MODE</span>
        <h1 className="font-heading text-3xl font-extrabold text-[#111111] mt-3">Exclusive Deals & Coupon Codes</h1>
        <p className="text-[14px] text-[#525252]">Apply any code below at unified checkout to see server-side discount verification.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {(data?.offers ?? []).map((o: any) => (
          <div key={o.id} className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
            <div className="h-40 relative">
              <SafeImage src={o.image_url} alt={o.title} />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#111111]/90 text-white text-[10px] font-bold">{o.badge_text}</span>
            </div>
            <div className="p-5">
              <h2 className="font-heading font-bold text-[#111111]">{o.title}</h2>
              <p className="text-[13px] text-[#525252] mt-1">{o.subtitle}</p>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(o.coupon_code).catch(() => {});
                  setCopied(o.coupon_code);
                  setTimeout(() => setCopied(""), 2000);
                }}
                className="mt-4 px-3 py-1.5 rounded-lg bg-[#EC0101]/10 text-[#EC0101] text-[12px] font-bold inline-flex items-center gap-1.5 border border-dashed border-[#EC0101]/40"
              >
                <Tag className="w-3.5 h-3.5" /> {copied === o.coupon_code ? "Copied!" : o.coupon_code}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-6">
        <h2 className="font-heading text-xl font-bold text-[#111111] mb-4">Active Demo Coupons</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data?.coupons ?? []).map((c: any) => (
            <div key={c.id} className="p-4 rounded-2xl bg-neutral-50 border border-slate-200">
              <p className="font-mono font-extrabold text-[#EC0101] text-[15px]">{c.code}</p>
              <p className="font-bold text-[#111111] text-[14px] mt-1">{c.title}</p>
              <p className="text-[12px] text-[#525252] mt-1">{c.description}</p>
              <p className="text-[11px] text-[#525252] mt-2">Min order: {formatMoney(c.min_order_minor, currency)} · Valid till {c.valid_until}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
