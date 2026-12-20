"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Check, ExternalLink, Info, ShieldAlert, Star } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { SafeImage } from "@/components/SafeImage";

export default function PackageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { currency, setCheckoutDraft } = useAppStore();
  const [guests, setGuests] = useState(2);

  const { data, isLoading } = useQuery({
    queryKey: ["package", id],
    queryFn: () => apiFetch<any>(`/packages/${id}`),
  });

  if (isLoading) return <div className="max-w-5xl mx-auto p-12 animate-pulse h-96 bg-slate-200 rounded-3xl m-8" />;
  const pk = data?.package;
  if (!pk) return <div className="max-w-xl mx-auto p-16 text-center text-[#525252]">Package not found.</div>;

  const subtotal = pk.price_per_person_minor * guests;
  const taxes = Math.round(subtotal * 0.12);
  const total = subtotal + taxes;

  function bookPackage() {
    setCheckoutDraft({
      booking_type: "package",
      title: pk.title,
      subtitle: `${pk.destination_name} · ${pk.duration_days}D/${pk.duration_nights}N · ${guests} travellers`,
      image_url: pk.hero_image_url,
      guests_count: guests,
      estimated_total_minor: total,
      items: [
        {
          item_type: "package",
          item_ref_id: pk.id,
          quantity: 1,
          nights: pk.duration_nights,
          label: pk.title,
          unit_price_minor: pk.price_per_person_minor,
        },
      ],
    });
    router.push("/checkout");
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-5 py-8 pb-20">
      <div className="relative h-72 sm:h-96 rounded-3xl overflow-hidden mb-8">
        <SafeImage src={pk.hero_image_url} alt={pk.title} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/30 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 text-white">
          <span className="px-3 py-1 rounded-full bg-[#EC0101] text-[11px] font-bold uppercase">
            {pk.is_international ? "International" : "Domestic"} · {pk.category} · {pk.duration_days}D/{pk.duration_nights}N
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold mt-2">{pk.title}</h1>
          <p className="text-[14px] text-slate-200 mt-1 inline-flex items-center gap-2">
            <Star className="w-4 h-4 fill-[#EC0101] text-[#EC0101]" /> {pk.rating} ({pk.review_count} sample reviews)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-heading text-lg font-bold text-[#111111] mb-2">Overview</h2>
            <p className="text-[14px] text-[#404040] leading-relaxed">{pk.summary}</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-heading text-lg font-bold text-[#111111] mb-4">Day-wise Itinerary</h2>
            <div className="space-y-3">
              {(pk.itinerary ?? []).map((d: any) => (
                <div key={d.day} className="p-4 rounded-xl bg-neutral-50 border border-slate-100">
                  <p className="font-heading font-bold text-[#111111] text-[15px]">{d.title}</p>
                  <ul className="mt-2 list-disc list-inside text-[13px] text-[#404040] space-y-1">
                    {(d.activities ?? []).map((act: string, i: number) => <li key={i}>{act}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="font-heading font-bold text-[#111111] mb-3">Inclusions</h3>
              <ul className="space-y-2 text-[13px] text-[#262626]">
                {(pk.inclusions ?? []).map((inc: string) => (
                  <li key={inc} className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A34A]" /> {inc}</li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="font-heading font-bold text-[#111111] mb-3">Exclusions</h3>
              <ul className="space-y-2 text-[13px] text-[#525252]">
                {(pk.exclusions ?? []).map((ex: string) => (
                  <li key={ex} className="flex items-center gap-2"><Info className="w-4 h-4 text-slate-400" /> {ex}</li>
                ))}
              </ul>
            </div>
          </div>

          {pk.is_international && pk.visa_note && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-[13px] text-amber-900">
                <p className="font-bold">Entry & Visa Information (Verify Before Booking)</p>
                <p className="mt-1">{pk.visa_note}</p>
                {pk.visa_source_url && (
                  <a href={pk.visa_source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 mt-2 font-semibold text-[#EC0101] hover:underline">
                    Official Source <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {pk.visa_last_updated && <p className="text-[11px] text-amber-700 mt-1">Last reviewed: {pk.visa_last_updated}. TRIVANA does not guarantee visa approvals.</p>}
              </div>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 bg-white rounded-3xl border border-slate-200 shadow-float p-6 space-y-4">
          <p className="font-heading text-2xl font-extrabold text-[#111111]">
            {formatMoney(pk.price_per_person_minor, currency)} <span className="text-[13px] font-medium text-[#525252]">/person</span>
          </p>
          <div>
            <label className="block text-[12px] font-bold text-[#262626] mb-1">Travellers</label>
            <input type="number" min={1} max={20} value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="w-full h-11 px-3 rounded-xl border border-slate-200 font-semibold" />
          </div>
          <div className="space-y-2 pt-3 border-t border-slate-100 text-[13px]">
            <div className="flex justify-between"><span>Package × {guests}</span><span>{formatMoney(subtotal, currency)}</span></div>
            <div className="flex justify-between"><span>Taxes (12% demo)</span><span>{formatMoney(taxes, currency)}</span></div>
            <div className="flex justify-between font-extrabold text-[#111111] text-[15px] pt-2 border-t border-slate-100"><span>Total</span><span>{formatMoney(total, currency)}</span></div>
          </div>
          <button type="button" onClick={bookPackage} className="w-full h-12 rounded-xl bg-[#EC0101] hover:bg-[#C40000] text-white font-bold text-[14px]">
            Book Package (Demo)
          </button>
        </aside>
      </div>
    </div>
  );
}
