"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  BadgeCheck,
  BedDouble,
  Check,
  Clock,
  MapPin,
  PartyPopper,
  ShieldCheck,
  Star,
  Users,
  Volume2,
  X,
} from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { SafeImage } from "./SafeImage";
import { PropertyCard } from "./PropertyCard";

export function PropertyDetailView({ id }: { id: string }) {
  const router = useRouter();
  const { currency, setCheckoutDraft } = useAppStore();
  const [checkIn, setCheckIn] = useState("2027-01-15");
  const [checkOut, setCheckOut] = useState("2027-01-18");
  const [guests, setGuests] = useState(2);
  const [addDecor, setAddDecor] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["property-detail", id],
    queryFn: () => apiFetch<any>(`/properties/${id}`),
  });

  const { data: avail } = useQuery({
    queryKey: ["property-avail", id, checkIn, checkOut, guests],
    queryFn: () =>
      apiFetch<any>(
        `/properties/${id}/availability?check_in=${checkIn}&check_out=${checkOut}&guests=${guests}`
      ),
    enabled: !!id && !!checkIn && !!checkOut && checkOut > checkIn,
  });

  if (isLoading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-10 space-y-4">
        <div className="h-96 bg-slate-200 rounded-3xl animate-pulse" />
        <div className="h-40 bg-slate-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  const p = data?.property;
  if (!p) {
    return <div className="max-w-xl mx-auto px-4 py-20 text-center text-[#525252]">Property not found.</div>;
  }

  const nights = avail?.nights ?? 3;
  const staySub = p.price_per_night_minor * nights;
  const addonMinor = addDecor ? 699900 : 0;
  const taxes = Math.round((staySub + addonMinor) * 0.12);
  const total = staySub + addonMinor + taxes;

  function onBook() {
    setCheckoutDraft({
      booking_type: "property",
      title: p.name,
      subtitle: `${p.city}, ${p.country} · ${nights} nights`,
      image_url: p.images?.[0],
      check_in_date: checkIn,
      check_out_date: checkOut,
      guests_count: guests,
      nights,
      estimated_total_minor: total,
      items: [
        {
          item_type: "property",
          item_ref_id: p.id,
          quantity: 1,
          nights,
          label: `${p.name} (${nights} nights)`,
          unit_price_minor: p.price_per_night_minor,
        },
      ],
    });
    router.push("/checkout");
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-5 py-8 pb-24">
      {/* Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-8 rounded-3xl overflow-hidden">
        <button
          type="button"
          onClick={() => setLightboxUrl(p.images?.[0])}
          className="md:col-span-2 h-80 md:h-[400px] overflow-hidden relative"
        >
          <SafeImage src={p.images?.[0]} alt={p.name} />
        </button>
        <div className="hidden md:grid md:col-span-2 grid-cols-2 gap-3 h-[400px]">
          {(p.images ?? []).slice(1, 5).map((url: string, i: number) => (
            <button key={i} type="button" onClick={() => setLightboxUrl(url)} className="overflow-hidden h-full">
              <SafeImage src={url} alt={`${p.name} ${i + 2}`} />
            </button>
          ))}
        </div>
      </div>

      {lightboxUrl && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setLightboxUrl(null)}>
          <button type="button" className="absolute top-5 right-5 text-white"><X className="w-7 h-7" /></button>
          <div className="max-w-4xl w-full max-h-[85vh] overflow-hidden rounded-2xl">
            <SafeImage src={lightboxUrl} alt="Gallery preview" className="w-full h-full object-contain" />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#16A34A]/12 text-[#15803D] text-[11px] font-bold">
                <BadgeCheck className="w-3.5 h-3.5" /> Verified Demo Property
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-200 text-[#111111] text-[11px] font-bold capitalize">
                {p.property_type}
              </span>
              {p.party_allowed && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EC0101]/15 text-[#B91C1C] text-[11px] font-bold">
                  <PartyPopper className="w-3.5 h-3.5" /> Party Permitted
                </span>
              )}
            </div>
            <h1 className="font-heading text-3xl font-extrabold text-[#111111]">{p.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-[13px] text-[#404040]">
              <span className="inline-flex items-center gap-1"><MapPin className="w-4 h-4 text-[#EC0101]" /> {p.address}</span>
              <span className="inline-flex items-center gap-1 font-bold text-[#111111]"><Star className="w-4 h-4 fill-[#EC0101] text-[#EC0101]" /> {p.guest_rating} ({p.review_count} reviews)</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-[13px] font-semibold text-[#262626]">
              <span className="inline-flex items-center gap-1.5"><Users className="w-4 h-4 text-[#EC0101]" /> Up to {p.max_guests} guests</span>
              <span className="inline-flex items-center gap-1.5"><BedDouble className="w-4 h-4 text-[#EC0101]" /> {p.bedrooms} bedrooms · {p.bathrooms} baths</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4 text-[#EC0101]" /> Check-in {p.check_in_time} · Check-out {p.check_out_time}</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-heading text-lg font-bold text-[#111111] mb-2">About This Property</h2>
            <p className="text-[14px] text-[#404040] leading-relaxed">{p.description}</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-heading text-lg font-bold text-[#111111] mb-4">Amenities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(p.amenities ?? []).map((a: string) => (
                <div key={a} className="flex items-center gap-2 text-[13px] text-[#262626]">
                  <Check className="w-4 h-4 text-[#16A34A]" /> {a}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="font-heading text-lg font-bold text-[#111111]">House Rules & Party Policy</h2>
            <p className="text-[13px] text-[#404040] flex items-start gap-2"><ShieldCheck className="w-4 h-4 text-[#EC0101] shrink-0 mt-0.5" /> {p.house_rules}</p>
            <p className="text-[13px] text-[#404040] flex items-start gap-2"><Volume2 className="w-4 h-4 text-[#EC0101] shrink-0 mt-0.5" /> {p.music_restrictions}</p>
            <p className="text-[13px] text-[#404040]"><strong>Cancellation:</strong> {p.cancellation_policy}</p>
            {p.security_deposit_minor > 0 && (
              <p className="text-[13px] text-[#404040]"><strong>Refundable Security Deposit (Events):</strong> {formatMoney(p.security_deposit_minor, currency)}</p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-heading text-lg font-bold text-[#111111] mb-3">Nearby Attractions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(p.nearby_attractions ?? []).map((n: any, idx: number) => (
                <div key={idx} className="p-3 rounded-xl bg-neutral-50 text-[13px]">
                  <p className="font-bold text-[#111111]">{n.name}</p>
                  <p className="text-[12px] text-[#525252]">{n.distance_km} km away</p>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-lg font-bold text-[#111111]">Guest Reviews</h2>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700">Sample Data</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(data?.reviews ?? []).slice(0, 4).map((rv: any) => (
                <div key={rv.id} className="p-4 rounded-xl bg-neutral-50 border border-slate-100">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-bold text-[13px] text-[#111111]">{rv.author_name}</p>
                    <span className="text-[12px] font-bold text-[#EC0101]">★ {rv.rating}</span>
                  </div>
                  <p className="text-[12px] text-[#404040]">{rv.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Booking Card */}
        <aside className="lg:sticky lg:top-28 bg-white rounded-3xl border border-slate-200 shadow-float p-6 space-y-4">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="font-heading text-2xl font-extrabold text-[#111111]">
                {formatMoney(p.price_per_night_minor, currency)}
              </span>
              <span className="text-[13px] text-[#525252]"> / night</span>
            </div>
            <span className="text-[12px] font-bold text-[#111111] inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-[#EC0101] text-[#EC0101]" /> {p.guest_rating}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-[#525252] mb-1">Check-in</label>
              <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full h-10 px-2.5 rounded-xl border border-slate-200 text-[12px] font-semibold" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#525252] mb-1">Check-out</label>
              <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full h-10 px-2.5 rounded-xl border border-slate-200 text-[12px] font-semibold" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#525252] mb-1">Guests (max {p.max_guests})</label>
            <input
              type="number"
              min={1}
              max={p.max_guests}
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] font-semibold"
            />
          </div>

          {p.party_allowed && (
            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#EC0101]/8 border border-[#EC0101]/20 cursor-pointer text-[12px]">
              <input type="checkbox" checked={addDecor} onChange={(e) => setAddDecor(e.target.checked)} className="mt-0.5 accent-[#EC0101]" />
              <span>
                <strong className="text-[#111111] block">Add Celebration Setup (+{formatMoney(699900, currency)})</strong>
                <span className="text-[#525252]">Balloon backdrop, fairy lights & cake table</span>
              </span>
            </label>
          )}

          {avail && !avail.available && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-[12px] font-semibold">
              {avail.reason}
            </div>
          )}

          <div className="space-y-2 pt-3 border-t border-slate-100 text-[13px]">
            <div className="flex justify-between text-[#404040]">
              <span>{formatMoney(p.price_per_night_minor, currency)} × {nights} nights</span>
              <span>{formatMoney(staySub, currency)}</span>
            </div>
            {addDecor && (
              <div className="flex justify-between text-[#404040]">
                <span>Celebration setup</span>
                <span>{formatMoney(addonMinor, currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#404040]">
              <span>Taxes & fees (12% demo)</span>
              <span>{formatMoney(taxes, currency)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-100 font-extrabold text-[#111111] text-[15px]">
              <span>Total</span>
              <span>{formatMoney(total, currency)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={avail && !avail.available}
            onClick={onBook}
            className="w-full h-12 rounded-xl bg-[#EC0101] hover:bg-[#C40000] disabled:opacity-50 text-white font-bold text-[14px] shadow-md shadow-[#EC0101]/25"
          >
            {p.instant_booking ? "Book Now (Demo Checkout)" : "Request to Book"}
          </button>
          <p className="text-[11px] text-center text-[#525252]">
            Server verifies price & creates a 15-min hold at checkout.
          </p>
        </aside>
      </div>

      {/* Similar Properties */}
      {(data?.similar ?? []).length > 0 && (
        <div className="mt-14">
          <h2 className="font-heading text-2xl font-extrabold text-[#111111] mb-5">Similar Stays Nearby</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.similar.map((sp: any) => (
              <PropertyCard key={sp.id} property={sp} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
