"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Flame,
  Gift,
  Heart,
  Home,
  Plane,
  Sparkles,
  Star,
  Tag,
  Users,
  Vote,
  Wallet,
  Zap,
} from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { HERO_SLIDES, PARTY_BG, STAY_CATEGORY_IMAGES } from "@/lib/images";
import { useAppStore } from "@/lib/store";
import { HomeBookingPanel } from "@/components/HomeBookingPanel";
import { SafeImage } from "@/components/SafeImage";
import { PropertyCard } from "@/components/PropertyCard";

const QUICK_ACTIONS = [
  { label: "Plan My Trip with AI", desc: "Instant custom itineraries", href: "/ai-planner", icon: Sparkles, accent: "from-[#EC0101] to-[#B80000]" },
  { label: "Party Tonight", desc: "Same-day ready venues", href: "/party-now", icon: Flame, accent: "from-[#111111] to-[#EC0101]" },
  { label: "Weekend Getaways", desc: "2–3 day quick escapes", href: "/holiday-packages", icon: Calendar, accent: "from-[#111111] to-[#262626]" },
  { label: "International Holidays", desc: "Bali, Dubai, Maldives & more", href: "/international", icon: Plane, accent: "from-[#DC2626] to-[#991B1B]" },
  { label: "Find Travel Buddies", desc: "Verified opt-in explorers", href: "/travel-buddies", icon: Users, accent: "from-[#262626] to-[#111111]" },
  { label: "Book a Private Villa", desc: "Pool villas & party homes", href: "/villas", icon: Home, accent: "from-[#EC0101] to-[#991B1B]" },
  { label: "Surprise Someone", desc: "Decor, cake & secret setup", href: "/plan-party?occasion=Surprise+Party", icon: Gift, accent: "from-[#B91C1C] to-[#EC0101]" },
  { label: "Create a Group Trip", desc: "Vote & split expenses", href: "/group-trips", icon: Wallet, accent: "from-[#111111] to-[#404040]" },
];

const PARTY_CATEGORIES = [
  "Birthday Parties",
  "Pool Parties",
  "Private Villa Parties",
  "Bachelor Parties",
  "College Parties",
  "Corporate Events",
  "Rooftop Parties",
  "Surprise Parties",
  "Anniversary Celebrations",
  "Destination Weddings",
  "Beach Parties",
  "Mountain Bonfire Experiences",
];

const BUDGET_PRESETS = [
  { label: "Under ₹5,000", max: 500000 },
  { label: "₹5k – ₹10k", max: 1000000 },
  { label: "₹10k – ₹20k", max: 2000000 },
  { label: "₹20k – ₹50k", max: 5000000 },
  { label: "₹50k – ₹1L", max: 10000000 },
  { label: "Luxury Trips", max: 25000000 },
];

const AI_PROMPTS = [
  "Plan a 5-day Manali trip for 6 friends under ₹60,000.",
  "Find an international beach holiday under ₹50,000.",
  "Organize a private birthday party in Jaipur tonight.",
  "Plan a honeymoon in Bali with a private pool villa.",
];

export default function HomePage() {
  const router = useRouter();
  const { currency, setAiWidgetOpen } = useAppStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const [destTab, setDestTab] = useState<"domestic" | "international">("domestic");
  const [budgetMax, setBudgetMax] = useState(2000000);
  const [aiInput, setAiInput] = useState("");
  const [copiedCode, setCopiedCode] = useState("");

  useEffect(() => {
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length), 6000);
    return () => clearInterval(t);
  }, []);

  const { data: offersData } = useQuery({
    queryKey: ["offers"],
    queryFn: () => apiFetch<any>("/offers"),
  });

  const { data: destData } = useQuery({
    queryKey: ["destinations-home", destTab],
    queryFn: () =>
      apiFetch<any>(`/destinations?international=${destTab === "international"}&limit=12`),
  });

  const { data: budgetData } = useQuery({
    queryKey: ["budget-home", budgetMax],
    queryFn: () => apiFetch<any>(`/budget-suggestions?max_budget_minor=${budgetMax}&travellers=2`),
  });

  const { data: propsData } = useQuery({
    queryKey: ["featured-stays"],
    queryFn: () => apiFetch<any>("/properties?page_size=4"),
  });

  const { data: actsData } = useQuery({
    queryKey: ["featured-activities"],
    queryFn: () => apiFetch<any>("/activities"),
  });

  const { data: groupsData } = useQuery({
    queryKey: ["featured-groups"],
    queryFn: () => apiFetch<any>("/groups"),
  });

  const { data: reviewsData } = useQuery({
    queryKey: ["reviews-home"],
    queryFn: () => apiFetch<any>("/reviews"),
  });

  const activeSlide = HERO_SLIDES[slideIdx];

  function copyCoupon(code: string) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 2000);
  }

  return (
    <div className="bg-transparent">
      {/* SECTION 1 — CINEMATIC HERO + FLOATING BOOKING PANEL (NO DOTS OVER HERO PHOTO) */}
      <section className="relative">
        <div className="relative h-[500px] sm:h-[540px] lg:h-[560px] overflow-hidden bg-[#0B0B0B]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.name}
              initial={{ opacity: 0.35, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.35 }}
              transition={{ duration: 0.9 }}
              className="absolute inset-0"
            >
              <SafeImage src={activeSlide.url} alt={activeSlide.name} loading="eager" />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-b from-[#111111]/65 via-[#111111]/45 to-[#111111]/85" />

          <div className="relative z-10 max-w-5xl mx-auto px-4 pt-16 sm:pt-20 text-center text-white">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[12px] font-semibold tracking-wide mb-5">
              <Zap className="w-3.5 h-3.5 text-[#EC0101]" />
              Featured: {activeSlide.name} — {activeSlide.subtitle}
            </span>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[58px] font-extrabold tracking-tight leading-[1.08]">
              Where Will Life Take You Next?
            </h1>
            <p className="mt-4 text-[16px] sm:text-[18px] text-slate-200 max-w-2xl mx-auto">
              Plan your journey, discover incredible stays and celebrate unforgettable moments.
            </p>
            <div className="mt-6 flex items-center justify-center gap-1.5">
              {HERO_SLIDES.map((s, i) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  aria-label={`View ${s.name}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === slideIdx ? "w-8 bg-[#EC0101]" : "w-2 bg-white/45 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Floating Booking Panel */}
        <div className="relative z-20 -mt-28 sm:-mt-32 px-4">
          <HomeBookingPanel />
        </div>
      </section>

      {/* SECTION 2 — QUICK ACTIONS */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-5 pt-14 pb-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {QUICK_ACTIONS.map((qa) => {
            const Icon = qa.icon;
            return (
              <Link
                key={qa.label}
                href={qa.href}
                className="group bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-card hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col items-start gap-2.5"
              >
                <span className={`w-10 h-10 rounded-xl bg-gradient-to-br ${qa.accent} text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-heading text-[13px] font-bold text-[#111111] leading-snug">{qa.label}</p>
                  <p className="text-[11px] text-[#525252] mt-0.5 line-clamp-1">{qa.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SECTION 3 — EXCLUSIVE OFFERS */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-5 py-10">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#EC0101]">Exclusive Offers (Demo)</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111]">
              Deals Across Travel & Celebrations
            </h2>
          </div>
          <Link href="/offers" className="text-[13px] font-semibold text-[#EC0101] inline-flex items-center gap-1 hover:underline shrink-0">
            All Offers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
          {(offersData?.offers ?? []).map((offer: any) => (
            <div key={offer.id} className="min-w-[290px] sm:min-w-[330px] bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden flex flex-col">
              <div className="relative h-32">
                <SafeImage src={offer.image_url} alt={offer.title} />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#111111]/90 text-white text-[10px] font-bold tracking-wide">
                  {offer.badge_text}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-heading text-[15px] font-bold text-[#111111]">{offer.title}</h3>
                  <p className="text-[12px] text-[#525252] mt-1">{offer.subtitle}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => copyCoupon(offer.coupon_code)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EC0101]/8 text-[#EC0101] text-[12px] font-bold border border-dashed border-[#EC0101]/40"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    {copiedCode === offer.coupon_code ? "Copied!" : offer.coupon_code}
                  </button>
                  <span className="text-[10px] text-[#525252]">Valid till {offer.valid_until}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4 — TRENDING DESTINATIONS */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-5 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#EC0101]">Trending Destinations</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111]">
              Iconic Domestic & International Escapes
            </h2>
          </div>
          <div className="inline-flex p-1 rounded-full bg-white border border-slate-200 shadow-sm w-fit">
            <button
              type="button"
              onClick={() => setDestTab("domestic")}
              className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors ${
                destTab === "domestic" ? "bg-[#111111] text-white" : "text-[#404040]"
              }`}
            >
              Domestic (30)
            </button>
            <button
              type="button"
              onClick={() => setDestTab("international")}
              className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors ${
                destTab === "international" ? "bg-[#111111] text-white" : "text-[#404040]"
              }`}
            >
              International (20)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(destData?.items ?? []).slice(0, 8).map((d: any) => (
            <Link
              key={d.id}
              href={`/destinations/${d.slug}`}
              className="group relative h-72 rounded-2xl overflow-hidden shadow-card hover:shadow-xl transition-all"
            >
              <SafeImage src={d.hero_image_url} alt={d.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/25 to-transparent" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[#111111] text-[11px] font-bold">
                {d.recommended_days} Days · {d.experiences_count} experiences
              </span>
              <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/25 backdrop-blur flex items-center justify-center text-white">
                <Heart className="w-4 h-4" />
              </span>
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <h3 className="font-heading text-xl font-extrabold">{d.name}</h3>
                <div className="flex items-center justify-between mt-1 text-[13px]">
                  <span className="text-slate-200">{d.country}</span>
                  <span className="font-bold text-[#FCA5A5]">
                    From {formatMoney(d.starting_price_minor, currency)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 5 — PLAN BY BUDGET */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-5 py-10">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-card p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-6">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#DC2626]">Smart Budget Finder</p>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111]">
                Plan by Your Budget
              </h2>
              <p className="text-[14px] text-[#525252] mt-1">
                Showing real demo inventory matching up to{" "}
                <strong className="text-[#EC0101]">{formatMoney(budgetMax, currency)}</strong> for 2 travellers.
              </p>
            </div>
            <div className="w-full lg:w-96">
              <input
                type="range"
                min={500000}
                max={25000000}
                step={500000}
                value={budgetMax}
                onChange={(e) => setBudgetMax(Number(e.target.value))}
                className="w-full accent-[#EC0101]"
                aria-label="Trip budget slider"
              />
              <div className="flex flex-wrap gap-1.5 mt-3">
                {BUDGET_PRESETS.map((b) => (
                  <button
                    key={b.label}
                    type="button"
                    onClick={() => setBudgetMax(b.max)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                      budgetMax === b.max
                        ? "bg-[#EC0101] text-white"
                        : "bg-neutral-50 text-[#262626] hover:bg-slate-200"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(budgetData?.packages ?? []).slice(0, 3).map((pk: any) => (
              <Link
                key={pk.id}
                href={`/packages/${pk.id}`}
                className="flex items-center gap-3.5 p-3 rounded-2xl border border-slate-200 hover:border-[#EC0101] transition-colors"
              >
                <div className="w-24 h-20 rounded-xl overflow-hidden shrink-0">
                  <SafeImage src={pk.hero_image_url} alt={pk.title} />
                </div>
                <div className="min-w-0">
                  <p className="font-heading text-[14px] font-bold text-[#111111] truncate">{pk.title}</p>
                  <p className="text-[12px] text-[#525252]">{pk.destination_name} · {pk.duration_days} Days</p>
                  <p className="text-[14px] font-extrabold text-[#EC0101] mt-1">
                    {formatMoney(pk.price_per_person_minor, currency)}{" "}
                    <span className="text-[11px] font-normal text-[#525252]">/person</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 — PARTY & CELEBRATIONS (CLASSY DARK DOT SPOTLIGHT) */}
      <section className="relative dark-dot-surface text-white py-16 my-6 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <SafeImage src={PARTY_BG} alt="Celebration nightlife" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/88 to-[#EC0101]/25" />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 lg:px-5">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EC0101]/20 text-[#FCA5A5] text-[11px] font-bold uppercase tracking-wider mb-4">
              TRIVANA Signature USP
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight">
              You Bring the People. We’ll Plan the Party.
            </h2>
            <p className="mt-3 text-[15px] text-slate-300 leading-relaxed">
              Venues, DJs, pool parties, themes, cakes, live singers, photography & overnight villa stays — customized and priced dynamically in minutes.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {PARTY_CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={`/plan-party?occasion=${encodeURIComponent(cat)}`}
                className="px-4 py-3.5 rounded-2xl bg-white/8 hover:bg-white/15 border border-white/12 text-[13px] font-semibold flex items-center justify-between transition-all"
              >
                <span>{cat}</span>
                <ArrowRight className="w-4 h-4 text-[#EC0101]" />
              </Link>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/plan-party"
              className="px-6 py-3.5 rounded-full bg-[#EC0101] hover:bg-[#C40000] text-white font-bold text-[14px] inline-flex items-center gap-2 shadow-lg shadow-[#EC0101]/30"
            >
              Plan Your Party <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/party-now"
              className="px-6 py-3.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/25 text-white font-bold text-[14px]"
            >
              Explore Party Now (Tonight)
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 7 — UNIQUE STAYS */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-5 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#EC0101]">Curated Stays</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111]">
              Unique Stays & Featured Properties
            </h2>
          </div>
          <Link href="/search" className="text-[13px] font-semibold text-[#EC0101] inline-flex items-center gap-1 hover:underline">
            Explore 180+ Stays <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category strip */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-5">
          {Object.entries(STAY_CATEGORY_IMAGES).map(([label, img]) => (
            <Link
              key={label}
              href={`/search?q=${encodeURIComponent(label.split(" ")[0])}`}
              className="shrink-0 w-36 group"
            >
              <div className="h-24 rounded-2xl overflow-hidden border border-slate-200 mb-2">
                <SafeImage src={img} alt={label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <p className="text-[12px] font-bold text-[#111111] truncate">{label}</p>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(propsData?.items ?? []).map((prop: any) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      </section>

      {/* SECTION 8 — EXPERIENCE MARKETPLACE */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-5 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#DC2626]">Experience Marketplace</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111]">
              Adventures, Yachts & Live Moments
            </h2>
          </div>
          <Link href="/experiences" className="text-[13px] font-semibold text-[#EC0101] inline-flex items-center gap-1 hover:underline">
            View All 40+ <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(actsData?.items ?? []).slice(0, 4).map((a: any) => (
            <Link
              key={a.id}
              href={`/experiences/${a.id}`}
              className="group bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden hover:shadow-lg transition-all"
            >
              <div className="h-44 overflow-hidden relative">
                <SafeImage src={a.image_url} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[#111111] text-[10px] font-bold uppercase">
                  {a.category.replace("_", " ")}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-heading text-[15px] font-bold text-[#111111] line-clamp-1">{a.title}</h3>
                <p className="text-[12px] text-[#525252] mt-1">{a.city} · {a.duration_hours} hrs</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-extrabold text-[#111111] text-[16px]">
                    {formatMoney(a.price_per_person_minor, currency)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#111111]">
                    <Star className="w-3.5 h-3.5 fill-[#EC0101] text-[#EC0101]" /> {a.rating}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 9 — AI TRAVEL PLANNER */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-5 py-10">
        <div className="rounded-3xl bg-gradient-to-br from-[#0B0B0B] via-[#1A1A1A] to-[#B80000] text-white p-7 sm:p-10 shadow-float">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#DC2626]" /> Powered by TRIVA AI (EN · Hindi · Hinglish)
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold">
              Your Personal AI Travel Expert
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (aiInput.trim()) setAiWidgetOpen(true, aiInput);
                else router.push("/ai-planner");
              }}
              className="mt-6 flex flex-col sm:flex-row gap-2.5"
            >
              <input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Tell us where you want to go, your budget and your vibe..."
                className="flex-1 h-14 px-5 rounded-2xl bg-white text-[#111111] placeholder:text-[#525252] text-[14px] font-medium focus:outline-none"
              />
              <button
                type="submit"
                className="h-14 px-7 rounded-2xl bg-[#EC0101] hover:bg-[#C40000] text-white font-bold text-[14px] inline-flex items-center justify-center gap-2 shrink-0"
              >
                <Sparkles className="w-4 h-4" /> Plan with TRIVA AI
              </button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              {AI_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setAiWidgetOpen(true, p)}
                  className="text-[12px] px-3.5 py-1.5 rounded-full bg-white/12 hover:bg-white/22 border border-white/15 text-slate-100 transition-colors text-left"
                >
                  “{p}”
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10 — GROUP TRAVEL */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-5 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#EC0101]">Group Travel & Split Expenses</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111]">
              Plan Together, Vote & Split Effortlessly
            </h2>
          </div>
          <Link href="/group-trips" className="text-[13px] font-semibold text-[#EC0101] inline-flex items-center gap-1 hover:underline">
            All Group Trips <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(groupsData?.items ?? []).slice(0, 2).map((g: any) => (
            <Link
              key={g.id}
              href={`/group-trips/${g.id}`}
              className="group bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden flex flex-col sm:flex-row hover:border-[#EC0101] transition-all"
            >
              <div className="sm:w-52 h-44 sm:h-auto shrink-0 overflow-hidden">
                <SafeImage src={g.cover_image_url} alt={g.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-[#B91C1C] bg-[#DC2626]/10 px-2.5 py-0.5 rounded-full">
                    <BadgeCheck className="w-3 h-3" /> Verified {g.group_type}
                  </span>
                  <h3 className="font-heading text-lg font-bold text-[#111111] mt-2">{g.title}</h3>
                  <p className="text-[13px] text-[#525252] mt-1 line-clamp-2">{g.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[12px] font-semibold text-[#262626]">
                  <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5 text-[#EC0101]" /> {g.member_count}/{g.max_members} joined</span>
                  <span className="inline-flex items-center gap-1"><Vote className="w-3.5 h-3.5 text-[#EC0101]" /> Open polls & split</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 11 — CUSTOMER REVIEWS (LABELED SAMPLE DATA) */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-5 py-12 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#16A34A]">Community Stories</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111]">
              Loved by Travellers & Celebration Hosts
            </h2>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 w-fit">
            Sample Seeded Reviews (Demo Mode)
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {(reviewsData?.items ?? []).slice(0, 5).map((r: any) => (
            <div key={r.id} className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-1 text-[#EC0101] mb-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#EC0101]" />
                  ))}
                </div>
                <p className="text-[13px] text-[#262626] leading-relaxed">“{r.comment}”</p>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <p className="text-[13px] font-bold text-[#111111]">{r.author_name}</p>
                <p className="text-[11px] text-[#525252]">{r.author_city} · {r.destination_name}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
