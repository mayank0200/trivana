"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Check, Clock, MapPin, Star } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { SafeImage } from "@/components/SafeImage";

export default function ExperienceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { currency, setCheckoutDraft } = useAppStore();
  const [guests, setGuests] = useState(2);
  const [slot, setSlot] = useState("10:30 AM");

  const { data, isLoading } = useQuery({
    queryKey: ["activity", id],
    queryFn: () => apiFetch<any>(`/activities/${id}`),
  });

  if (isLoading) return <div className="max-w-5xl mx-auto p-12 h-80 bg-slate-200 animate-pulse rounded-3xl m-8" />;
  const a = data?.activity;
  if (!a) return <div className="max-w-xl mx-auto p-16 text-center text-[#525252]">Experience not found.</div>;

  const subtotal = a.price_per_person_minor * guests;
  const total = subtotal + Math.round(subtotal * 0.12);

  function book() {
    setCheckoutDraft({
      booking_type: "activity",
      title: a.title,
      subtitle: `${a.city} · Slot ${slot} · ${guests} guests`,
      image_url: a.image_url,
      guests_count: guests,
      estimated_total_minor: total,
      items: [
        {
          item_type: "activity",
          item_ref_id: a.id,
          quantity: 1,
          nights: 1,
          label: `${a.title} (${slot})`,
          unit_price_minor: a.price_per_person_minor,
        },
      ],
    });
    router.push("/checkout");
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 lg:px-5 py-8 pb-20 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2 space-y-6">
        <div className="h-80 sm:h-96 rounded-3xl overflow-hidden"><SafeImage src={a.image_url} alt={a.title} /></div>
        <div>
          <span className="px-3 py-1 rounded-full bg-[#DC2626]/15 text-[#B91C1C] text-[11px] font-bold uppercase">{a.category.replace("_", " ")}</span>
          <h1 className="font-heading text-3xl font-extrabold text-[#111111] mt-2">{a.title}</h1>
          <p className="text-[13px] text-[#525252] mt-1 flex items-center gap-3">
            <span className="inline-flex items-center gap-1"><MapPin className="w-4 h-4 text-[#EC0101]" /> {a.city}, {a.country}</span>
            <span className="inline-flex items-center gap-1"><Clock className="w-4 h-4" /> {a.duration_hours} hours</span>
            <span className="inline-flex items-center gap-1 font-bold text-[#111111]"><Star className="w-4 h-4 fill-[#EC0101] text-[#EC0101]" /> {a.rating}</span>
          </p>
          <p className="mt-4 text-[14px] text-[#404040] leading-relaxed">{a.description}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="font-heading font-bold text-[#111111] mb-3">What’s Included</h2>
          <div className="grid sm:grid-cols-2 gap-2.5 text-[13px] text-[#262626]">
            {(a.highlights ?? []).map((h: string) => <p key={h} className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A34A]" /> {h}</p>)}
          </div>
        </div>
      </div>

      <aside className="bg-white rounded-3xl border border-slate-200 shadow-float p-6 space-y-4">
        <p className="font-heading text-2xl font-extrabold text-[#111111]">{formatMoney(a.price_per_person_minor, currency)} <span className="text-[13px] font-medium text-[#525252]">/person</span></p>
        <div>
          <label className="block text-[12px] font-bold text-[#262626] mb-1.5">Choose Time Slot</label>
          <div className="grid grid-cols-2 gap-2">
            {(a.available_slots ?? ["10:30 AM", "03:00 PM"]).map((s: string) => (
              <button key={s} type="button" onClick={() => setSlot(s)} className={`py-2 rounded-xl text-[12px] font-semibold border ${slot === s ? "border-[#EC0101] bg-[#EC0101]/10 text-[#EC0101]" : "border-slate-200"}`}>{s}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[12px] font-bold text-[#262626] mb-1">Participants</label>
          <input type="number" min={1} max={20} value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="w-full h-11 px-3 rounded-xl border border-slate-200 font-semibold" />
        </div>
        <div className="flex justify-between pt-3 border-t border-slate-100 font-extrabold text-[#111111]">
          <span>Est. Total (incl. tax)</span><span>{formatMoney(total, currency)}</span>
        </div>
        <button type="button" onClick={book} className="w-full h-12 rounded-xl bg-[#EC0101] hover:bg-[#C40000] text-white font-bold">Book Experience</button>
      </aside>
    </div>
  );
}
