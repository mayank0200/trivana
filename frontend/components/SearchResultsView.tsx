"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Grid2X2,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { PropertyCard } from "./PropertyCard";

const AMENITY_FLAGS = [
  ["free_cancellation", "Free Cancellation"],
  ["breakfast_included", "Breakfast Included"],
  ["has_pool", "Swimming Pool"],
  ["private_pool", "Private Pool"],
  ["party_allowed", "Party Allowed"],
  ["pet_friendly", "Pet Friendly"],
  ["couple_friendly", "Couple Friendly"],
  ["mountain_view", "Mountain View"],
  ["beach_access", "Beach Access"],
  ["instant_booking", "Instant Booking"],
  ["accessible", "Accessible"],
] as const;

function SearchResultsInner({ defaultType = "all", heading = "Search Stays" }: { defaultType?: string; heading?: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const { currency } = useAppStore();

  const [city, setCity] = useState(params.get("city") || "");
  const [q, setQ] = useState(params.get("q") || "");
  const [propertyType, setPropertyType] = useState(params.get("property_type") || defaultType);
  const [maxPriceMajor, setMaxPriceMajor] = useState(Number(params.get("max_price") || 60000));
  const [minRating, setMinRating] = useState(params.get("min_rating") || "");
  const [guests, setGuests] = useState(params.get("guests") || "2");
  const [sort, setSort] = useState(params.get("sort") || "recommended");
  const [page, setPage] = useState(Number(params.get("page") || 1));
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [view, setView] = useState<"grid" | "list" | "map">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const pt = params.get("property_type");
    if (pt) setPropertyType(pt);
    const c = params.get("city");
    if (c !== null) setCity(c);
  }, [params]);

  const queryStr = new URLSearchParams();
  if (q) queryStr.set("q", q);
  if (city) queryStr.set("city", city);
  if (propertyType && propertyType !== "all") queryStr.set("property_type", propertyType);
  if (maxPriceMajor < 60000) queryStr.set("max_price", String(maxPriceMajor * 100));
  if (minRating) queryStr.set("min_rating", minRating);
  if (guests) queryStr.set("guests", guests);
  queryStr.set("sort", sort);
  queryStr.set("page", String(page));
  queryStr.set("page_size", "12");
  Object.entries(flags).forEach(([k, v]) => {
    if (v) queryStr.set(k, "true");
  });

  const { data, isLoading } = useQuery({
    queryKey: ["properties", queryStr.toString()],
    queryFn: () => apiFetch<any>(`/properties?${queryStr.toString()}`),
  });

  function toggleFlag(key: string) {
    setPage(1);
    setFlags((f) => ({ ...f, [key]: !f[key] }));
  }

  function resetAll() {
    setCity("");
    setQ("");
    setPropertyType(defaultType);
    setMaxPriceMajor(60000);
    setMinRating("");
    setFlags({});
    setPage(1);
    router.replace(defaultType === "all" ? "/search" : `/${defaultType}s`);
  }

  const sidebarContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-[16px] font-bold text-[#111111]">Filters</h2>
        <button type="button" onClick={resetAll} className="text-[12px] font-semibold text-[#EC0101] hover:underline">
          Reset all
        </button>
      </div>

      <div>
        <label className="block text-[12px] font-bold text-[#262626] mb-1.5">Property Type</label>
        <div className="flex flex-wrap gap-1.5">
          {["all", "hotel", "villa", "resort"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setPropertyType(t);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-full text-[12px] font-semibold capitalize transition-colors ${
                propertyType === t ? "bg-[#111111] text-white" : "bg-neutral-50 text-[#262626] hover:bg-slate-200"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-[12px] font-bold text-[#262626]">Max Price / Night</label>
          <span className="text-[12px] font-bold text-[#EC0101]">{formatMoney(maxPriceMajor * 100, currency)}</span>
        </div>
        <input
          type="range"
          min={2500}
          max={60000}
          step={1500}
          value={maxPriceMajor}
          onChange={(e) => {
            setMaxPriceMajor(Number(e.target.value));
            setPage(1);
          }}
          className="w-full accent-[#EC0101]"
        />
      </div>

      <div>
        <label className="block text-[12px] font-bold text-[#262626] mb-1.5">Guest Rating</label>
        <div className="flex gap-1.5">
          {[
            ["", "Any"],
            ["4.3", "4.3+"],
            ["4.6", "4.6+"],
            ["4.8", "4.8+"],
          ].map(([val, lbl]) => (
            <button
              key={lbl}
              type="button"
              onClick={() => {
                setMinRating(val);
                setPage(1);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[12px] font-semibold border ${
                minRating === val
                  ? "border-[#EC0101] bg-[#EC0101]/10 text-[#EC0101]"
                  : "border-slate-200 text-[#404040]"
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-[12px] font-bold text-[#262626] mb-2">Amenities & Policies</label>
        <div className="space-y-2">
          {AMENITY_FLAGS.map(([key, label]) => (
            <label key={key} className="flex items-center gap-2.5 text-[13px] text-[#262626] cursor-pointer">
              <input
                type="checkbox"
                checked={!!flags[key]}
                onChange={() => toggleFlag(key)}
                className="w-4 h-4 accent-[#EC0101] rounded"
              />
              {label}
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-5 py-8 pb-20">
      {/* Header Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-extrabold text-[#111111]">{heading}</h1>
            <p className="text-[13px] text-[#525252]">
              {data ? `${data.total} verified demo properties found` : "Searching inventory…"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-none">
              <Search className="w-4 h-4 text-[#525252] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setPage(1);
                }}
                placeholder="City (Goa, Manali, Bali…)"
                className="h-10 pl-9 pr-3 w-full sm:w-52 rounded-xl border border-slate-200 text-[13px]"
              />
            </div>
            <input
              type="number"
              min={1}
              max={20}
              value={guests}
              onChange={(e) => {
                setGuests(e.target.value);
                setPage(1);
              }}
              className="h-10 px-3 w-24 rounded-xl border border-slate-200 text-[13px]"
              title="Guests"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-10 px-3 rounded-xl border border-slate-200 text-[13px] font-semibold"
            >
              <option value="recommended">Recommended</option>
              <option value="popularity">Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Best Rated</option>
            </select>
            <div className="hidden sm:flex border border-slate-200 rounded-xl p-0.5 bg-neutral-50">
              {[
                ["grid", Grid2X2],
                ["list", List],
                ["map", MapIcon],
              ].map(([id, Icon]: any) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setView(id)}
                  aria-label={`${id} view`}
                  className={`p-2 rounded-lg ${view === id ? "bg-white text-[#EC0101] shadow-sm" : "text-[#525252]"}`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden h-10 px-3 rounded-xl border border-slate-200 text-[13px] font-semibold inline-flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 bg-white rounded-2xl border border-slate-200 shadow-card p-5 sticky top-28">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 lg:hidden flex justify-end">
            <div className="w-80 max-w-[90vw] bg-white h-full p-5 overflow-y-auto">
              <div className="flex justify-end mb-2">
                <button type="button" onClick={() => setMobileFiltersOpen(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              {sidebarContent}
            </div>
          </div>
        )}

        {/* Results */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-80 rounded-2xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : view === "map" ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
              <div className="rounded-2xl bg-gradient-to-br from-[#111111]/5 via-[#EC0101]/5 to-[#DC2626]/10 border border-slate-200 p-6">
                <p className="text-[13px] font-semibold text-[#111111] mb-4 flex items-center gap-2">
                  <MapIcon className="w-4 h-4 text-[#EC0101]" /> Interactive Demo Map Pins (Connect Google Maps / Mapbox key for live tiles)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(data?.items ?? []).map((p: any) => (
                    <div key={p.id} className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#EC0101] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-[#111111] truncate">{p.name}</p>
                        <p className="text-[11px] text-[#525252]">{p.city} · {p.latitude.toFixed(2)}°N, {p.longitude.toFixed(2)}°E</p>
                        <p className="text-[12px] font-bold text-[#EC0101] mt-1">{formatMoney(p.price_per_night_minor, currency)}/night</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (data?.items ?? []).length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <p className="font-heading text-lg font-bold text-[#111111]">No matching stays found</p>
              <p className="text-[13px] text-[#525252] mt-1">Try widening your budget or clearing a few filters.</p>
              <button type="button" onClick={resetAll} className="mt-4 px-5 py-2.5 rounded-xl bg-[#EC0101] text-white text-[13px] font-semibold">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className={view === "list" ? "space-y-4" : "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"}>
              {(data?.items ?? []).map((prop: any) => (
                <PropertyCard key={prop.id} property={prop} layout={view === "list" ? "list" : "grid"} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {data && data.total_pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-[13px] font-semibold text-[#262626] px-3">
                Page {data.page} of {data.total_pages}
              </span>
              <button
                type="button"
                disabled={page >= data.total_pages}
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SearchResultsView(props: { defaultType?: string; heading?: string }) {
  return (
    <Suspense fallback={<div className="max-w-[1440px] mx-auto px-5 py-16 text-center text-[#525252]">Loading stays…</div>}>
      <SearchResultsInner {...props} />
    </Suspense>
  );
}
