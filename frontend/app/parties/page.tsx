"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Flame, MapPin, PartyPopper, Star } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { PARTY_BG } from "@/lib/images";
import { useAppStore } from "@/lib/store";
import { SafeImage } from "@/components/SafeImage";

export default function PartiesPage() {
  const router = useRouter();
  const { currency, setCheckoutDraft } = useAppStore();
  const [vendorCat, setVendorCat] = useState("all");

  const { data: pkgs } = useQuery({ queryKey: ["party-pkgs"], queryFn: () => apiFetch<any>("/parties/packages") });
  const { data: vendors } = useQuery({
    queryKey: ["vendors", vendorCat],
    queryFn: () => apiFetch<any>(`/parties/vendors${vendorCat !== "all" ? `?category=${vendorCat}` : ""}`),
  });

  function bookPartyPackage(p: any) {
    setCheckoutDraft({
      booking_type: "party",
      title: p.title,
      subtitle: `${p.city} · ${p.occasion} · ${p.guest_capacity} guests`,
      image_url: p.image_url,
      guests_count: p.guest_capacity,
      estimated_total_minor: p.price_minor,
      items: [{ item_type: "party_package", item_ref_id: p.id, quantity: 1, nights: 1, label: p.title, unit_price_minor: p.price_minor }],
    });
    router.push("/checkout");
  }

  return (
    <div className="pb-20">
      <section className="relative bg-[#111111] text-white py-16 overflow-hidden">
        <div className="absolute inset-0 opacity-25"><SafeImage src={PARTY_BG} alt="Parties" /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#111111] via-[#111111]/90 to-transparent" />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 lg:px-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EC0101]/20 text-[#FCA5A5] text-[11px] font-bold uppercase mb-4">
            <PartyPopper className="w-3.5 h-3.5" /> Celebrations Hub
          </span>
          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold max-w-2xl leading-tight">
            You Bring the People. We’ll Plan the Party.
          </h1>
          <p className="text-[16px] text-slate-200 max-w-xl mt-3">
            Customize private villa parties, rooftop nights, DJs, decor, catering, photographers & overnight stays in one live calculator.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/plan-party" className="px-6 py-3.5 rounded-full bg-[#EC0101] hover:bg-[#C40000] text-white font-bold text-[14px] inline-flex items-center gap-2">
              Open 8-Step Party Wizard <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/party-now" className="px-6 py-3.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-[14px] inline-flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#FCA5A5]" /> Party Now (Tonight)
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 lg:px-5 pt-12 space-y-12">
        <section>
          <h2 className="font-heading text-2xl font-extrabold text-[#111111] mb-5">Ready-to-Book Party Packages</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(pkgs?.items ?? []).map((p: any) => (
              <div key={p.id} className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden flex flex-col">
                <div className="h-44 relative">
                  <SafeImage src={p.image_url} alt={p.title} />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#111111]/90 text-white text-[10px] font-bold">{p.occasion}</span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-[15px] font-bold text-[#111111]">{p.title}</h3>
                    <p className="text-[12px] text-[#525252] mt-1">{p.city} · Up to {p.guest_capacity} guests · {p.theme} theme</p>
                    <ul className="mt-2.5 text-[11px] text-[#404040] space-y-1">
                      {(p.included_services ?? []).slice(0, 3).map((s: string) => <li key={s}>• {s}</li>)}
                    </ul>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-heading font-extrabold text-[#111111] text-[17px]">{formatMoney(p.price_minor, currency)}</span>
                    <button type="button" onClick={() => bookPartyPackage(p)} className="px-3.5 py-1.5 rounded-xl bg-[#EC0101] text-white text-[12px] font-bold">
                      Book
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <h2 className="font-heading text-2xl font-extrabold text-[#111111]">Verified Event Vendor Marketplace (Demo)</h2>
            <select value={vendorCat} onChange={(e) => setVendorCat(e.target.value)} className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold">
              <option value="all">All Vendor Categories</option>
              {["dj", "photographer", "videographer", "decorator", "caterer", "event_planner", "singer", "cake", "transport", "cleaning"].map((c) => (
                <option key={c} value={c}>{c.replace("_", " ")}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(vendors?.items ?? []).slice(0, 9).map((v: any) => (
              <div key={v.id} className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EC0101]/10 text-[#EC0101] text-[10px] font-bold uppercase">{v.category.replace("_", " ")}</span>
                    <span className="inline-flex items-center gap-1 text-[12px] font-bold"><Star className="w-3.5 h-3.5 fill-[#EC0101] text-[#EC0101]" /> {v.rating}</span>
                  </div>
                  <h3 className="font-heading text-[16px] font-bold text-[#111111] mt-2">{v.business_name}</h3>
                  <p className="text-[12px] text-[#525252] inline-flex items-center gap-1 mt-0.5"><MapPin className="w-3.5 h-3.5" /> {v.city}</p>
                  <p className="text-[12px] text-[#404040] mt-2 line-clamp-2">{v.description}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-[13px] font-extrabold text-[#111111]">From {formatMoney(v.starting_price_minor, currency)}</span>
                  <Link href="/plan-party" className="text-[12px] font-bold text-[#EC0101] hover:underline">Add in Wizard →</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
