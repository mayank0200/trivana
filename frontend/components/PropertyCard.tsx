"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  MapPin,
  Star,
  ChevronLeft,
  ChevronRight,
  PartyPopper,
  Check,
} from "lucide-react";
import { SafeImage } from "./SafeImage";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export interface PropertyItem {
  id: number;
  name: string;
  property_type: string;
  city: string;
  country: string;
  guest_rating: number;
  review_count: number;
  price_per_night_minor: number;
  original_price_minor?: number | null;
  taxes_minor?: number;
  total_per_night_minor?: number;
  max_guests: number;
  bedrooms: number;
  free_cancellation: boolean;
  breakfast_included: boolean;
  party_allowed: boolean;
  private_pool: boolean;
  has_pool: boolean;
  instant_booking: boolean;
  image_url: string;
  images?: string[];
  amenities?: string[];
}

export function PropertyCard({ property, layout = "grid" }: { property: PropertyItem; layout?: "grid" | "list" }) {
  const router = useRouter();
  const { currency, wishlistKeys, toggleWishlistKey, user, setCheckoutDraft } = useAppStore();
  const imgs = property.images && property.images.length > 0 ? property.images : [property.image_url];
  const [imgIdx, setImgIdx] = useState(0);
  const wKey = `property:${property.id}`;
  const isSaved = wishlistKeys.includes(wKey);
  const detailHref = property.property_type === "villa" ? `/villas/${property.id}` : `/hotels/${property.id}`;

  async function onWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlistKey(wKey);
    if (user) {
      apiFetch("/wishlist/toggle", {
        method: "POST",
        body: JSON.stringify({
          item_type: "property",
          item_id: property.id,
          title: property.name,
          image_url: imgs[0],
          price_minor: property.price_per_night_minor,
        }),
      }).catch(() => {});
    }
  }

  function onBookNow(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setCheckoutDraft({
      booking_type: "property",
      title: property.name,
      subtitle: `${property.city}, ${property.country}`,
      image_url: imgs[0],
      guests_count: Math.min(2, property.max_guests),
      nights: 2,
      estimated_total_minor: property.price_per_night_minor * 2,
      items: [
        {
          item_type: "property",
          item_ref_id: property.id,
          quantity: 1,
          nights: 2,
          label: property.name,
          unit_price_minor: property.price_per_night_minor,
        },
      ],
    });
    router.push("/checkout");
  }

  const taxMinor = property.taxes_minor ?? Math.round(property.price_per_night_minor * 0.12);

  return (
    <div
      className={`group bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex ${
        layout === "list" ? "flex-col sm:flex-row" : "flex-col"
      }`}
    >
      {/* Image Carousel */}
      <div
        className={`relative overflow-hidden bg-slate-100 shrink-0 ${
          layout === "list" ? "sm:w-72 h-56 sm:h-auto" : "h-52 w-full"
        }`}
      >
        <Link href={detailHref} className="block w-full h-full">
          <SafeImage
            src={imgs[imgIdx]}
            alt={property.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#111111] text-[11px] font-bold capitalize shadow-sm">
            {property.property_type}
          </span>
          {property.party_allowed && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EC0101] text-white text-[10px] font-bold shadow-sm">
              <PartyPopper className="w-3 h-3" /> Party OK
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onWishlist}
          aria-label="Save to wishlist"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-sm transition-colors"
        >
          <Heart className={`w-4 h-4 ${isSaved ? "fill-[#EC0101] text-[#EC0101]" : "text-[#262626]"}`} />
        </button>

        {imgs.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setImgIdx((imgIdx - 1 + imgs.length) % imgs.length);
              }}
              aria-label="Previous photo"
              className="opacity-0 group-hover:opacity-100 absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center shadow transition-opacity"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setImgIdx((imgIdx + 1) % imgs.length);
              }}
              aria-label="Next photo"
              className="opacity-0 group-hover:opacity-100 absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center shadow transition-opacity"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link href={detailHref} className="hover:text-[#EC0101] transition-colors">
              <h3 className="font-heading text-[15px] font-bold text-[#111111] line-clamp-1">
                {property.name}
              </h3>
            </Link>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#111111] text-white text-[12px] font-bold shrink-0">
              <Star className="w-3 h-3 fill-[#EC0101] text-[#EC0101]" />
              {property.guest_rating.toFixed(1)}
            </span>
          </div>

          <p className="mt-1 flex items-center gap-1 text-[12px] text-[#525252]">
            <MapPin className="w-3.5 h-3.5 text-[#EC0101]" />
            {property.city}, {property.country} · {property.review_count} reviews · Up to {property.max_guests} guests
          </p>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {property.free_cancellation && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#16A34A] bg-[#16A34A]/10 px-2 py-0.5 rounded-md">
                <Check className="w-3 h-3" /> Free cancellation
              </span>
            )}
            {property.breakfast_included && (
              <span className="text-[11px] font-medium text-[#262626] bg-slate-100 px-2 py-0.5 rounded-md">
                Breakfast included
              </span>
            )}
            {property.private_pool && (
              <span className="text-[11px] font-medium text-[#B91C1C] bg-[#DC2626]/10 px-2 py-0.5 rounded-md">
                Private Pool
              </span>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-2">
          <div>
            {property.original_price_minor && (
              <p className="text-[11px] text-[#525252] line-through">
                {formatMoney(property.original_price_minor, currency)}
              </p>
            )}
            <p className="text-[19px] font-extrabold text-[#111111] leading-tight font-heading">
              {formatMoney(property.price_per_night_minor, currency)}
              <span className="text-[11px] font-medium text-[#525252]"> /night</span>
            </p>
            <p className="text-[10px] text-[#525252]">
              + {formatMoney(taxMinor, currency)} taxes (demo)
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Link
              href={detailHref}
              className="px-3 py-2 rounded-xl border border-slate-200 text-[12px] font-semibold text-[#111111] hover:border-[#EC0101] hover:text-[#EC0101] transition-colors"
            >
              Details
            </Link>
            <button
              type="button"
              onClick={onBookNow}
              className="px-3.5 py-2 rounded-xl bg-[#EC0101] hover:bg-[#C40000] text-white text-[12px] font-semibold transition-colors"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
