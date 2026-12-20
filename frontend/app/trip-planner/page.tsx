"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ExternalLink, Loader2, Printer, Sparkles } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";

function TripPlannerInner() {
  const params = useSearchParams();
  const { currency } = useAppStore();
  const [origin, setOrigin] = useState(params.get("origin") || "Delhi");
  const [destination, setDestination] = useState(params.get("destination") || "Manali");
  const [startDate, setStartDate] = useState("2027-02-10");
  const [endDate, setEndDate] = useState("2027-02-14");
  const [travellers, setTravellers] = useState(Number(params.get("travellers") || 4));
  const [budgetInr, setBudgetInr] = useState(Number(params.get("budget") || 60000));
  const [category, setCategory] = useState(params.get("category") || "friends");
  const [includeParty, setIncludeParty] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch<any>("/ai/trip-planner/generate", {
        method: "POST",
        body: JSON.stringify({
          origin,
          destination,
          start_date: startDate,
          end_date: endDate,
          travellers_count: travellers,
          budget_total_minor: budgetInr * 100,
          category,
          include_party: includeParty,
          save: true,
        }),
      });
      setResult(res);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-5 py-8 pb-20 space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-extrabold text-[#111111]">Domestic & International Trip Planner</h1>
        <p className="text-[14px] text-[#525252] mt-1">Generate a structured day-wise itinerary, matched stays, transport, budget breakdown & entry info.</p>
      </div>

      <form onSubmit={generate} className="bg-white rounded-3xl border border-slate-200 shadow-card p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-[11px] font-bold uppercase text-[#525252] mb-1">Origin</label>
          <input value={origin} onChange={(e) => setOrigin(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[13px] font-semibold" />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-[#525252] mb-1">Destination</label>
          <input value={destination} onChange={(e) => setDestination(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[13px] font-semibold" />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-[#525252] mb-1">Start Date</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[13px] font-semibold" />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-[#525252] mb-1">End Date</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[13px] font-semibold" />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-[#525252] mb-1">Travellers</label>
          <input type="number" min={1} max={30} value={travellers} onChange={(e) => setTravellers(Number(e.target.value))} className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[13px] font-semibold" />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-[#525252] mb-1">Total Budget (₹)</label>
          <input type="number" step={5000} value={budgetInr} onChange={(e) => setBudgetInr(Number(e.target.value))} className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[13px] font-semibold" />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-[#525252] mb-1">Travel Style</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[13px] font-semibold capitalize">
            {["friends", "couple", "family", "honeymoon", "solo", "adventure", "luxury", "backpacking", "student", "corporate", "road_trip"].map((c) => (
              <option key={c} value={c}>{c.replace("_", " ")}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col justify-end gap-2">
          <label className="text-[12px] font-semibold inline-flex items-center gap-1.5">
            <input type="checkbox" checked={includeParty} onChange={(e) => setIncludeParty(e.target.checked)} className="accent-[#EC0101]" />
            Include private party night
          </label>
          <button type="submit" disabled={loading} className="h-11 rounded-xl bg-[#EC0101] hover:bg-[#C40000] text-white font-bold text-[13px] inline-flex items-center justify-center gap-1.5">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Generate Trip Plan
          </button>
        </div>
      </form>

      {result && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-float p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#16A34A]/15 text-[#15803D]">
                Saved · Share Code: {result.share_code}
              </span>
              <h2 className="font-heading text-2xl font-extrabold text-[#111111] mt-2">
                {result.plan.destination} — {result.plan.days} Days Itinerary
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-heading text-2xl font-extrabold text-[#EC0101]">{formatMoney(result.plan.estimated_total_minor, currency)}</p>
                <p className="text-[11px] text-[#525252]">{formatMoney(result.plan.estimated_per_person_minor, currency)} / person (est.)</p>
              </div>
              <button type="button" onClick={() => window.print()} className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50" title="Print PDF">
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-[12px]">
            {Object.entries(result.plan.breakdown).map(([k, v]: any) => (
              <div key={k} className="p-3 rounded-xl bg-neutral-50">
                <p className="text-[#525252] capitalize">{k.replace("_minor", "")}</p>
                <p className="font-extrabold text-[#111111] text-[15px] mt-0.5">{formatMoney(v, currency)}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {(result.plan.itinerary_days ?? []).map((d: any) => (
              <div key={d.day} className="p-4 rounded-2xl border border-slate-200">
                <p className="font-heading font-bold text-[#111111]">Day {d.day}: {d.title}</p>
                <ul className="mt-2 list-disc list-inside text-[13px] text-[#404040] space-y-1">
                  {(d.activities ?? []).map((a: string, i: number) => <li key={i}>{a}</li>)}
                </ul>
              </div>
            ))}
          </div>

          {result.plan.visa_info?.note && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-[12px] text-amber-900">
              <strong>Entry & Visa Note:</strong> {result.plan.visa_info.note}{" "}
              {result.plan.visa_info.source_url && (
                <a href={result.plan.visa_info.source_url} target="_blank" rel="noreferrer" className="text-[#EC0101] font-bold inline-flex items-center gap-0.5 hover:underline ml-1">
                  Official Portal <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Link href={`/search?city=${encodeURIComponent(result.plan.destination)}`} className="px-5 py-2.5 rounded-xl bg-[#EC0101] text-white text-[13px] font-bold">
              Browse Matched Stays
            </Link>
            <Link href="/group-trips" className="px-5 py-2.5 rounded-xl border border-slate-200 text-[#111111] text-[13px] font-bold">
              Share With a Group & Split Cost
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TripPlannerPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-[#525252]">Loading trip planner…</div>}>
      <TripPlannerInner />
    </Suspense>
  );
}
