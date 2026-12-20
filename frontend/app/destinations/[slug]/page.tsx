"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CloudSun, ExternalLink, Sparkles } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { SafeImage } from "@/components/SafeImage";
import { PropertyCard } from "@/components/PropertyCard";

export default function DestinationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { currency, setAiWidgetOpen } = useAppStore();

  const { data, isLoading } = useQuery({
    queryKey: ["destination", slug],
    queryFn: () => apiFetch<any>(`/destinations/${slug}`),
  });

  if (isLoading) return <div className="max-w-6xl mx-auto p-10 h-96 bg-slate-200 animate-pulse rounded-3xl m-8" />;
  const d = data?.destination;
  if (!d) return <div className="max-w-xl mx-auto p-16 text-center text-[#525252]">Destination not found.</div>;

  return (
    <div className="pb-20">
      <div className="relative h-80 sm:h-[400px] bg-[#111111]">
        <SafeImage src={d.hero_image_url} alt={d.name} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/35 to-transparent" />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 lg:px-5 h-full flex flex-col justify-end pb-10 text-white">
          <span className="text-[12px] font-bold uppercase tracking-wider text-[#FCA5A5]">{d.country} · Best Season: {d.best_season}</span>
          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold mt-1">{d.name}</h1>
          <p className="text-[15px] text-slate-200 max-w-2xl mt-2">{d.description}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setAiWidgetOpen(true, `Plan a ${d.recommended_days}-day ${d.name} trip for 4 friends under ₹60,000.`)}
              className="px-5 py-2.5 rounded-full bg-[#EC0101] text-white text-[13px] font-bold inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" /> Plan {d.name} with TRIVA AI
            </button>
            <Link href={`/plan-party?city=${encodeURIComponent(d.name)}`} className="px-5 py-2.5 rounded-full bg-[#EC0101] text-white text-[13px] font-bold">
              Plan a Party in {d.name}
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 lg:px-5 pt-8 space-y-10">
        {data?.weather && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CloudSun className="w-8 h-8 text-[#EC0101]" />
              <div>
                <p className="font-heading font-bold text-[#111111]">Seasonal Weather Estimate: {data.weather.temp_c}°C · {data.weather.condition}</p>
                <p className="text-[12px] text-[#525252]">Pack: {(data.weather.packing ?? []).join(", ")}</p>
              </div>
            </div>
            {d.is_international && d.visa_source_url && (
              <a href={d.visa_source_url} target="_blank" rel="noreferrer" className="text-[12px] font-bold text-[#EC0101] inline-flex items-center gap-1 hover:underline">
                Official Visa Info <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}

        {(data?.properties ?? []).length > 0 && (
          <section>
            <h2 className="font-heading text-2xl font-extrabold text-[#111111] mb-4">Top Stays in {d.name}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.properties.map((p: any) => <PropertyCard key={p.id} property={p} />)}
            </div>
          </section>
        )}

        {(data?.packages ?? []).length > 0 && (
          <section>
            <h2 className="font-heading text-2xl font-extrabold text-[#111111] mb-4">Curated Packages</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.packages.map((pk: any) => (
                <Link key={pk.id} href={`/packages/${pk.id}`} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-card hover:shadow-lg transition-all">
                  <div className="h-44"><SafeImage src={pk.hero_image_url} alt={pk.title} /></div>
                  <div className="p-4">
                    <p className="font-heading font-bold text-[#111111]">{pk.title}</p>
                    <p className="text-[14px] font-extrabold text-[#EC0101] mt-1">{formatMoney(pk.price_per_person_minor, currency)} /person</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
