"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Clock, Flame, MapPin, Zap } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { SafeImage } from "@/components/SafeImage";

export default function PartyNowPage() {
  const router = useRouter();
  const { currency, setCheckoutDraft } = useAppStore();
  const [city, setCity] = useState("");
  const [guests, setGuests] = useState("");

  const qs = new URLSearchParams();
  if (city) qs.set("city", city);
  if (guests) qs.set("guests", guests);

  const { data, isLoading } = useQuery({
    queryKey: ["party-now", qs.toString()],
    queryFn: () => apiFetch<any>(`/parties/now?${qs.toString()}`),
  });

  function bookVenue(v: any) {
    setCheckoutDraft({
      booking_type: "party",
      title: `${v.name} (Party Now — Tonight)`,
      subtitle: `${v.city} · Setup in ${v.setup_time_hours} hrs`,
      image_url: v.image_url,
      guests_count: Math.min(20, v.capacity),
      estimated_total_minor: v.base_price_minor,
      items: [{ item_type: "venue", item_ref_id: v.id, quantity: 1, nights: 1, label: v.name, unit_price_minor: v.base_price_minor }],
    });
    router.push("/checkout");
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-5 py-8 pb-20 space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-[#111111] to-[#EC0101] text-white p-7 sm:p-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-[11px] font-bold uppercase mb-3">
          <Flame className="w-3.5 h-3.5" /> Same-Day Availability (Demo)
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold">Party Now — Ready Tonight</h1>
        <p className="text-[14px] text-white/90 mt-2 max-w-2xl">
          Discover venues & celebration kits available today with setup times, open slots, and clear instant-booking eligibility.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City (Jaipur, Goa, Mumbai…)" className="h-11 px-4 rounded-xl bg-white text-[#111111] text-[13px] w-60" />
          <input type="number" value={guests} onChange={(e) => setGuests(e.target.value)} placeholder="Guests" className="h-11 px-4 rounded-xl bg-white text-[#111111] text-[13px] w-32" />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">{[1, 2, 3].map((i) => <div key={i} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />)}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(data?.venues ?? []).map((v: any) => (
            <div key={v.id} className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden flex flex-col">
              <div className="h-44 relative">
                <SafeImage src={v.image_url} alt={v.name} />
                <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold ${v.instant_booking ? "bg-[#16A34A] text-white" : "bg-amber-400 text-[#111111]"}`}>
                  {v.instant_booking ? "INSTANT TONIGHT" : "REQUEST (~15m SLA)"}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-heading text-[16px] font-bold text-[#111111]">{v.name}</h3>
                  <p className="text-[12px] text-[#525252] mt-1 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {v.city} ({v.distance_km} km)</span>
                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Setup: {v.setup_time_hours}h</span>
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {(v.available_slots ?? []).map((s: string) => (
                      <span key={s} className="text-[10px] px-2 py-0.5 rounded-md bg-neutral-50 text-[#262626] font-semibold">{s}</span>
                    ))}
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="font-heading text-lg font-extrabold text-[#111111]">{formatMoney(v.base_price_minor, currency)}</p>
                    <p className="text-[10px] text-[#525252]">Up to {v.capacity} guests</p>
                  </div>
                  <button type="button" onClick={() => bookVenue(v)} className="px-4 py-2 rounded-xl bg-[#EC0101] text-white text-[12px] font-bold inline-flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" /> {v.instant_booking ? "Lock Now" : "Request"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
