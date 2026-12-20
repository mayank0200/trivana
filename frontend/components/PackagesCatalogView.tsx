"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Clock, Star } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { SafeImage } from "./SafeImage";

export function PackagesCatalogView({
  mode = "all",
  heading = "Holiday Packages",
}: {
  mode?: "all" | "domestic" | "international";
  heading?: string;
}) {
  const { currency } = useAppStore();
  const [category, setCategory] = useState("all");
  const [q, setQ] = useState("");

  const qs = new URLSearchParams();
  if (mode === "domestic") qs.set("international", "false");
  if (mode === "international") qs.set("international", "true");
  if (category !== "all") qs.set("category", category);
  if (q) qs.set("q", q);

  const { data, isLoading } = useQuery({
    queryKey: ["packages", qs.toString()],
    queryFn: () => apiFetch<any>(`/packages?${qs.toString()}`),
  });

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-5 py-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-3xl font-extrabold text-[#111111]">{heading}</h1>
          <p className="text-[14px] text-[#525252] mt-1">Stays, transfers, sightseeing & optional celebration add-ons bundled cleanly.</p>
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search Bali, Manali, Dubai…"
          className="h-11 px-4 rounded-xl border border-slate-200 bg-white text-[13px] w-full md:w-72"
        />
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {["all", "friends", "couple", "family", "honeymoon", "adventure", "luxury", "backpacking", "student", "corporate"].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold capitalize transition-colors ${
              category === c ? "bg-[#111111] text-white" : "bg-white border border-slate-200 text-[#262626]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-80 rounded-2xl bg-slate-200 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(data?.items ?? []).map((pk: any) => (
            <Link key={pk.id} href={`/packages/${pk.id}`} className="group bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden hover:shadow-lg transition-all flex flex-col">
              <div className="relative h-48 overflow-hidden">
                <SafeImage src={pk.hero_image_url} alt={pk.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#111111]/90 text-white text-[10px] font-bold uppercase">
                  {pk.is_international ? "International" : "Domestic"} · {pk.category}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-heading text-[15px] font-bold text-[#111111] line-clamp-1">{pk.title}</h3>
                  <p className="text-[12px] text-[#525252] mt-1 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {pk.duration_days}D/{pk.duration_nights}N · {pk.destination_name}
                  </p>
                </div>
                <div className="flex items-end justify-between pt-3 border-t border-slate-100">
                  <div>
                    <p className="text-[18px] font-extrabold text-[#EC0101]">{formatMoney(pk.price_per_person_minor, currency)}</p>
                    <p className="text-[10px] text-[#525252]">per person</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#111111]">
                    <Star className="w-3.5 h-3.5 fill-[#EC0101] text-[#EC0101]" /> {pk.rating}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
