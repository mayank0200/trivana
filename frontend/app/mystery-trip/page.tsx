"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Gift, Sparkles } from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function MysteryTripPage() {
  const router = useRouter();
  const setCheckoutDraft = useAppStore((s) => s.setCheckoutDraft);
  const [budget, setBudget] = useState(25000);
  const [vibe, setVibe] = useState("Mountains & Bonfire");
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState("2027-02-20");

  function reserveMystery() {
    setCheckoutDraft({
      booking_type: "mystery",
      title: `TRIVANA Mystery Trip (${vibe})`,
      subtitle: `Destination revealed 48 hours before ${date} · Valid ID check required`,
      check_in_date: date,
      check_out_date: date,
      guests_count: guests,
      estimated_total_minor: budget * 100,
      items: [{ item_type: "package", item_ref_id: 1, quantity: 1, nights: 3, label: `Mystery Escape (${vibe})`, unit_price_minor: budget * 100 }],
    });
    router.push("/checkout");
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 pb-20">
      <div className="bg-gradient-to-br from-[#111111] via-[#1F1F1F] to-[#EC0101] text-white rounded-3xl p-8 sm:p-10 shadow-float space-y-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold uppercase">
          <Gift className="w-3.5 h-3.5" /> Surprise Destination Mode
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold">Book a Mystery Trip</h1>
        <p className="text-[14px] text-slate-200">Pick your budget, vibe & dates — we keep the destination secret until reveal time while verifying travel eligibility first.</p>
        <div className="bg-white text-[#111111] rounded-2xl p-6 grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-bold mb-1">Total Budget (₹)</label>
            <input type="number" step={5000} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full h-11 px-3 rounded-xl border border-slate-200 font-semibold" />
          </div>
          <div>
            <label className="block text-[12px] font-bold mb-1">Preferred Vibe</label>
            <select value={vibe} onChange={(e) => setVibe(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 font-semibold">
              <option>Mountains & Bonfire</option>
              <option>Beach & Nightlife</option>
              <option>Royal Heritage & Luxury</option>
              <option>Adventure & Rafting</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-bold mb-1">Departure Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 font-semibold" />
          </div>
          <div>
            <label className="block text-[12px] font-bold mb-1">Travellers</label>
            <input type="number" min={1} max={10} value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="w-full h-11 px-3 rounded-xl border border-slate-200 font-semibold" />
          </div>
          <button type="button" onClick={reserveMystery} className="sm:col-span-2 h-12 rounded-xl bg-[#EC0101] text-white font-bold inline-flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" /> Reserve Mystery Escape (Demo)
          </button>
        </div>
      </div>
    </div>
  );
}
