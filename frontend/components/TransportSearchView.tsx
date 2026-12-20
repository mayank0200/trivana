"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Bus, Car, Plane, Search, TrainFront } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";

const MODE_META = {
  flight: { label: "Flights", icon: Plane, color: "#EC0101" },
  train: { label: "Trains", icon: TrainFront, color: "#DC2626" },
  bus: { label: "Buses", icon: Bus, color: "#EC0101" },
  cab: { label: "Cabs", icon: Car, color: "#111111" },
};

function TransportInner({ mode }: { mode: "flight" | "train" | "bus" | "cab" }) {
  const router = useRouter();
  const params = useSearchParams();
  const { currency, setCheckoutDraft } = useAppStore();
  const [origin, setOrigin] = useState(params.get("origin") || "");
  const [destination, setDestination] = useState(params.get("destination") || "");
  const [travelClass, setTravelClass] = useState(params.get("class") || "all");
  const [guests, setGuests] = useState(2);

  const meta = MODE_META[mode];
  const Icon = meta.icon;

  const qs = new URLSearchParams({ mode });
  if (origin) qs.set("origin", origin);
  if (destination) qs.set("destination", destination);
  if (travelClass !== "all") qs.set("travel_class", travelClass);

  const { data, isLoading } = useQuery({
    queryKey: ["transport", qs.toString()],
    queryFn: () => apiFetch<any>(`/transportation?${qs.toString()}`),
  });

  function bookItem(t: any) {
    setCheckoutDraft({
      booking_type: "transport",
      title: `${t.provider_name} — ${t.origin} to ${t.destination}`,
      subtitle: `${t.code} · ${t.travel_class} · ${t.departure_time} – ${t.arrival_time}`,
      guests_count: guests,
      estimated_total_minor: t.price_minor * guests,
      items: [
        {
          item_type: "transport",
          item_ref_id: t.id,
          quantity: 1,
          nights: 1,
          label: `${t.provider_name} (${t.origin} → ${t.destination})`,
          unit_price_minor: t.price_minor,
        },
      ],
    });
    router.push("/checkout");
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-5 py-8 pb-20">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-6 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl text-white flex items-center justify-center" style={{ backgroundColor: meta.color }}>
              <Icon className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-heading text-2xl font-extrabold text-[#111111]">Search {meta.label}</h1>
              <p className="text-[12px] text-[#525252]">Demo inventory adapter — live supplier booking requires authorized API credentials.</p>
            </div>
          </div>
          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            DEMO INVENTORY
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="From (Delhi, Mumbai, Jaipur…)" className="h-11 px-3.5 rounded-xl border border-slate-200 text-[13px] font-medium" />
          <input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="To (Goa, Manali, Dubai…)" className="h-11 px-3.5 rounded-xl border border-slate-200 text-[13px] font-medium" />
          <input type="number" min={1} max={12} value={guests} onChange={(e) => setGuests(Number(e.target.value))} placeholder="Travellers" className="h-11 px-3.5 rounded-xl border border-slate-200 text-[13px] font-medium" />
          <select value={travelClass} onChange={(e) => setTravelClass(e.target.value)} className="h-11 px-3 rounded-xl border border-slate-200 text-[13px] font-medium">
            <option value="all">All Classes / Types</option>
            {mode === "flight" && (
              <>
                <option value="Economy">Economy</option>
                <option value="Business">Business</option>
              </>
            )}
            {mode === "train" && (
              <>
                <option value="3AC">3AC</option>
                <option value="AC Chair Car">AC Chair Car</option>
              </>
            )}
          </select>
          <button type="button" className="h-11 rounded-xl bg-[#EC0101] text-white font-bold text-[13px] inline-flex items-center justify-center gap-1.5">
            <Search className="w-4 h-4" /> Filter Routes
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 bg-slate-200 rounded-2xl animate-pulse" />)}</div>
      ) : (data?.items ?? []).length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-[#525252]">
          No {mode} routes matched. Clear origin/destination to view all seeded demo routes.
        </div>
      ) : (
        <div className="space-y-3">
          {(data?.items ?? []).map((t: any) => (
            <div key={t.id} className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#EC0101]/40 transition-colors">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div>
                  <p className="font-heading text-[16px] font-bold text-[#111111]">{t.provider_name}</p>
                  <p className="text-[12px] text-[#525252]">{t.code} · {t.travel_class}</p>
                </div>
                <div className="flex items-center gap-3 text-[14px] font-bold text-[#111111]">
                  <div>
                    <p>{t.departure_time}</p>
                    <p className="text-[11px] font-medium text-[#525252]">{t.origin}</p>
                  </div>
                  <div className="flex-1 flex flex-col items-center text-[11px] text-[#525252]">
                    <span>{t.duration_text}</span>
                    <div className="w-full h-[1px] bg-slate-300 relative my-1 flex items-center justify-end">
                      <ArrowRight className="w-3 h-3 text-[#EC0101] bg-white" />
                    </div>
                    <span>{t.stops === 0 ? "Direct" : `${t.stops} stop(s)`}</span>
                  </div>
                  <div className="text-right">
                    <p>{t.arrival_time}</p>
                    <p className="text-[11px] font-medium text-[#525252]">{t.destination}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(t.amenities ?? []).slice(0, 3).map((a: string) => (
                    <span key={a} className="text-[11px] px-2 py-0.5 rounded-md bg-neutral-50 text-[#404040]">{a}</span>
                  ))}
                  {t.refundable && <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#16A34A]/10 text-[#15803D] font-medium">Refundable</span>}
                </div>
              </div>
              <div className="flex items-center justify-between md:flex-col md:items-end gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
                <div className="text-right">
                  <p className="font-heading text-xl font-extrabold text-[#111111]">{formatMoney(t.price_minor, currency)}</p>
                  <p className="text-[11px] text-[#525252]">{t.seats_available} seats · per person</p>
                </div>
                <button
                  type="button"
                  onClick={() => bookItem(t)}
                  className="px-5 py-2.5 rounded-xl bg-[#EC0101] hover:bg-[#C40000] text-white text-[13px] font-bold"
                >
                  Select & Book
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function TransportSearchView({ mode }: { mode: "flight" | "train" | "bus" | "cab" }) {
  return (
    <Suspense fallback={<div className="max-w-5xl mx-auto p-12 text-center text-[#525252]">Loading routes…</div>}>
      <TransportInner mode={mode} />
    </Suspense>
  );
}
