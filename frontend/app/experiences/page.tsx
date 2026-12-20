"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Clock, MapPin, Star } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { SafeImage } from "@/components/SafeImage";

function ExperiencesInner() {
  const params = useSearchParams();
  const { currency } = useAppStore();
  const [city, setCity] = useState(params.get("city") || "");
  const [category, setCategory] = useState("all");

  const qs = new URLSearchParams();
  if (city) qs.set("city", city);
  if (category !== "all") qs.set("category", category);

  const { data, isLoading } = useQuery({
    queryKey: ["activities", qs.toString()],
    queryFn: () => apiFetch<any>(`/activities?${qs.toString()}`),
  });

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-5 py-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-3xl font-extrabold text-[#111111]">Experiences & Reel Creators</h1>
          <p className="text-[14px] text-[#525252] mt-1">Scuba, paragliding, yachts, desert safaris, private cinema & travel reel shoots.</p>
        </div>
        <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Filter by city…" className="h-11 px-4 rounded-xl border border-slate-200 bg-white text-[13px] w-full md:w-64" />
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {["all", "scuba", "paragliding", "rafting", "trekking", "desert_safari", "hot_air_balloon", "yacht", "camping", "private_cinema", "live_music", "food_tour", "reel_creator"].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold capitalize ${
              category === c ? "bg-[#DC2626] text-white" : "bg-white border border-slate-200 text-[#262626]"
            }`}
          >
            {c.replace("_", " ")}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">{[1, 2, 3, 4].map((i) => <div key={i} className="h-72 bg-slate-200 rounded-2xl animate-pulse" />)}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(data?.items ?? []).map((a: any) => (
            <Link key={a.id} href={`/experiences/${a.id}`} className="group bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden hover:shadow-lg transition-all flex flex-col">
              <div className="relative h-48 overflow-hidden">
                <SafeImage src={a.image_url} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[#111111] text-[10px] font-bold uppercase">
                  {a.category.replace("_", " ")}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-heading text-[15px] font-bold text-[#111111] line-clamp-1">{a.title}</h3>
                  <p className="text-[12px] text-[#525252] mt-1 inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {a.city} · <Clock className="w-3.5 h-3.5 ml-1" /> {a.duration_hours}h</p>
                </div>
                <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
                  <span className="font-extrabold text-[#111111] text-[17px]">{formatMoney(a.price_per_person_minor, currency)}</span>
                  <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#111111]"><Star className="w-3.5 h-3.5 fill-[#EC0101] text-[#EC0101]" /> {a.rating}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ExperiencesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-[#525252]">Loading experiences…</div>}>
      <ExperiencesInner />
    </Suspense>
  );
}
