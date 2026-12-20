"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { SafeImage } from "@/components/SafeImage";

export default function WishlistPage() {
  const { user, currency } = useAppStore();
  const { data } = useQuery({
    queryKey: ["wishlist-page", user?.id],
    queryFn: () => apiFetch<any>("/wishlist"),
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-3">
        <Heart className="w-10 h-10 text-[#EC0101] mx-auto" />
        <h1 className="font-heading text-2xl font-extrabold text-[#111111]">Sign in to view your Wishlist</h1>
        <Link href="/login" className="inline-block px-6 py-2.5 rounded-full bg-[#EC0101] text-white font-bold text-[13px]">Login</Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-5 py-8 pb-20">
      <h1 className="font-heading text-3xl font-extrabold text-[#111111] mb-6">Saved Wishlist</h1>
      {(data?.items ?? []).length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-[#525252]">
          No saved items yet. Tap the heart icon on any stay or villa to save it here.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {data.items.map((w: any) => (
            <Link key={w.id} href={`/hotels/${w.item_id}`} className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
              <div className="h-44"><SafeImage src={w.image_url} alt={w.title} /></div>
              <div className="p-4">
                <p className="font-heading font-bold text-[#111111] truncate">{w.title}</p>
                <p className="text-[14px] font-extrabold text-[#EC0101] mt-1">{formatMoney(w.price_minor, currency)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
