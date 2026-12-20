"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Check, CheckCircle2, ChevronLeft, ChevronRight, PartyPopper, Sparkles } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { SafeImage } from "@/components/SafeImage";

const STEPS = [
  "Occasion",
  "Event Details",
  "Venue",
  "Services",
  "Theme",
  "Food Menu",
  "Summary",
  "Confirm",
];

const OCCASIONS = ["Birthday", "Bachelor Party", "Anniversary", "College Party", "Corporate Event", "Friends Reunion", "Pool Party", "Wedding", "Engagement", "Surprise Party", "Custom Event"];
const VENUE_TYPES = ["villa", "farmhouse", "resort", "hotel", "rooftop", "banquet", "beach", "lawn", "camping"];
const THEMES = ["Bollywood", "Neon", "Luxury", "Retro", "Beach", "Royal", "Minimal", "Floral", "Gaming", "Custom Theme"];
const COURSES = ["snacks", "main_course", "desserts", "mocktails"];

function PlanPartyInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { currency, setCheckoutDraft } = useAppStore();

  const [step, setStep] = useState(1);
  const [occasion, setOccasion] = useState(params.get("occasion") || "Birthday");
  const [city, setCity] = useState(params.get("city") || "Jaipur");
  const [eventDate, setEventDate] = useState("2027-01-25");
  const [startTime, setStartTime] = useState("18:00");
  const [endTime, setEndTime] = useState("23:30");
  const [guestCount, setGuestCount] = useState(Number(params.get("guests") || 20));
  const [budgetMinor, setBudgetMinor] = useState(Number(params.get("budget") || 50000) * 100);
  const [indoorOutdoor, setIndoorOutdoor] = useState("both");
  const [overnightStay, setOvernightStay] = useState(false);
  const [venueType, setVenueType] = useState(params.get("venue") || "villa");
  const [venueId, setVenueId] = useState<number | null>(null);
  const [serviceCodes, setServiceCodes] = useState<string[]>(["dj", "decoration", "cake"]);
  const [theme, setTheme] = useState("Luxury");
  const [foodType, setFoodType] = useState("vegetarian");
  const [foodCourses, setFoodCourses] = useState<string[]>(["snacks", "main_course", "desserts", "mocktails"]);
  const [notes, setNotes] = useState("");
  const [estimate, setEstimate] = useState<any>(null);
  const [estError, setEstError] = useState("");
  const [quoteStatus, setQuoteStatus] = useState<string | null>(null);

  const { data: servicesData } = useQuery({
    queryKey: ["event-services"],
    queryFn: () => apiFetch<any>("/parties/services"),
  });

  const { data: venuesData } = useQuery({
    queryKey: ["party-venues", city, venueType],
    queryFn: () => apiFetch<any>(`/parties/venues?city=${encodeURIComponent(city)}&venue_type=${venueType}`),
  });

  useEffect(() => {
    setEstError("");
    apiFetch<any>("/parties/estimate", {
      method: "POST",
      body: JSON.stringify({
        venue_id: venueId,
        venue_type: venueType,
        guest_count: guestCount,
        overnight_stay: overnightStay,
        selected_service_codes: serviceCodes,
        food_type: foodType,
        food_courses: foodCourses,
      }),
    })
      .then((res) => setEstimate(res))
      .catch((err) => setEstError(err.message));
  }, [venueId, venueType, guestCount, overnightStay, serviceCodes, foodType, foodCourses]);

  function toggleService(code: string) {
    setServiceCodes((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  }

  function toggleCourse(c: string) {
    setFoodCourses((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  async function requestQuote() {
    const res = await apiFetch<any>("/parties/customizations", {
      method: "POST",
      body: JSON.stringify({
        occasion,
        city,
        event_date: eventDate,
        start_time: startTime,
        end_time: endTime,
        guest_count: guestCount,
        budget_minor: budgetMinor,
        indoor_outdoor: indoorOutdoor,
        overnight_stay: overnightStay,
        venue_type: venueType,
        venue_id: venueId,
        selected_service_codes: serviceCodes,
        theme,
        food_type: foodType,
        food_courses: foodCourses,
        special_notes: notes,
        request_quote_only: true,
      }),
    });
    setQuoteStatus(`Quote #${res.id} submitted to TRIVANA vendors! Expected response within ~2 hours (demo).`);
  }

  function proceedToCheckout() {
    const chosenVenue = (venuesData?.items ?? []).find((v: any) => v.id === venueId) || (venuesData?.items ?? [])[0];
    const items = [];
    if (chosenVenue) {
      items.push({
        item_type: "venue",
        item_ref_id: chosenVenue.id,
        quantity: 1,
        nights: 1,
        label: chosenVenue.name,
        unit_price_minor: chosenVenue.base_price_minor,
      });
    }
    (servicesData?.items ?? [])
      .filter((s: any) => serviceCodes.includes(s.code))
      .forEach((s: any) => {
        items.push({
          item_type: "event_service",
          item_ref_id: s.id,
          quantity: 1,
          nights: 1,
          label: s.name,
          unit_price_minor: s.price_minor,
        });
      });
    setCheckoutDraft({
      booking_type: "party",
      title: `${occasion} Party in ${city} (${theme} Theme)`,
      subtitle: `${eventDate} · ${guestCount} guests · ${startTime}–${endTime}`,
      check_in_date: eventDate,
      check_out_date: eventDate,
      guests_count: guestCount,
      estimated_total_minor: estimate?.total_minor ?? 4000000,
      items: items.length ? items : [{ item_type: "party_package", item_ref_id: 1, quantity: 1, nights: 1, label: `${occasion} Custom Package`, unit_price_minor: 2999900 }],
    });
    router.push("/checkout");
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-5 py-8 pb-24">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EC0101]/12 text-[#B91C1C] text-[11px] font-bold uppercase">
          <PartyPopper className="w-3.5 h-3.5" /> 8-Step Interactive Party Builder
        </span>
        <h1 className="font-heading text-3xl font-extrabold text-[#111111] mt-2">Design Your Complete Celebration</h1>
      </div>

      {/* Stepper */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
        {STEPS.map((label, idx) => {
          const n = idx + 1;
          const active = n === step;
          const done = n < step;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setStep(n)}
              className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[12px] font-bold transition-all ${
                active ? "bg-[#EC0101] text-white shadow-md" : done ? "bg-[#16A34A]/15 text-[#15803D]" : "bg-white border border-slate-200 text-[#525252]"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white/25 flex items-center justify-center text-[11px]">
                {done ? <Check className="w-3.5 h-3.5" /> : n}
              </span>
              {label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <div>
              <h2 className="font-heading text-xl font-bold text-[#111111] mb-4">Step 1 — Select Occasion</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {OCCASIONS.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOccasion(o)}
                    className={`p-4 rounded-2xl border text-left font-semibold text-[14px] transition-all ${
                      occasion === o ? "border-[#EC0101] bg-[#EC0101]/10 text-[#111111]" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-heading text-xl font-bold text-[#111111]">Step 2 — Event Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-bold text-[#262626] mb-1">City</label>
                  <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#262626] mb-1">Event Date</label>
                  <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#262626] mb-1">Start Time</label>
                  <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#262626] mb-1">End Time</label>
                  <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#262626] mb-1">Guest Count</label>
                  <input type="number" min={2} max={300} value={guestCount} onChange={(e) => setGuestCount(Number(e.target.value))} className="w-full h-11 px-3 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#262626] mb-1">Target Budget (₹)</label>
                  <input type="number" step={5000} value={Math.round(budgetMinor / 100)} onChange={(e) => setBudgetMinor(Number(e.target.value) * 100)} className="w-full h-11 px-3 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div className="flex flex-wrap gap-6 pt-2 text-[13px]">
                <select value={indoorOutdoor} onChange={(e) => setIndoorOutdoor(e.target.value)} className="h-10 px-3 rounded-xl border border-slate-200">
                  <option value="both">Indoor & Outdoor</option>
                  <option value="indoor">Indoor Only</option>
                  <option value="outdoor">Outdoor Only</option>
                </select>
                <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                  <input type="checkbox" checked={overnightStay} onChange={(e) => setOvernightStay(e.target.checked)} className="accent-[#EC0101]" />
                  Include overnight stay (+₹8,000 est.)
                </label>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-heading text-xl font-bold text-[#111111]">Step 3 — Select Venue Type & Property</h2>
              <div className="flex flex-wrap gap-2">
                {VENUE_TYPES.map((vt) => (
                  <button
                    key={vt}
                    type="button"
                    onClick={() => {
                      setVenueType(vt);
                      setVenueId(null);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold capitalize ${
                      venueType === vt ? "bg-[#111111] text-white" : "bg-neutral-50 text-[#262626]"
                    }`}
                  >
                    {vt}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(venuesData?.items ?? []).length === 0 ? (
                  <p className="text-[13px] text-[#525252] col-span-2">No exact {venueType} venues seeded in {city} — a curated partner match price is applied automatically.</p>
                ) : (
                  (venuesData?.items ?? []).map((v: any) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVenueId(v.id)}
                      className={`text-left rounded-2xl border overflow-hidden transition-all ${
                        venueId === v.id ? "border-[#EC0101] ring-2 ring-[#EC0101]/30" : "border-slate-200"
                      }`}
                    >
                      <div className="h-28"><SafeImage src={v.image_url} alt={v.name} /></div>
                      <div className="p-3">
                        <p className="font-bold text-[13px] text-[#111111]">{v.name}</p>
                        <p className="text-[11px] text-[#525252]">Cap: {v.capacity} · {formatMoney(v.base_price_minor, currency)}</p>
                        <p className="text-[10px] text-[#525252] mt-1">{v.noise_limit_note}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="font-heading text-xl font-bold text-[#111111] mb-4">Step 4 — Select Services (16 Add-ons)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(servicesData?.items ?? []).map((s: any) => {
                  const selected = serviceCodes.includes(s.code);
                  return (
                    <button
                      key={s.code}
                      type="button"
                      onClick={() => toggleService(s.code)}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        selected ? "border-[#EC0101] bg-[#EC0101]/6" : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-bold text-[13px] text-[#111111]">{s.name}</p>
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${selected ? "bg-[#EC0101] text-white" : "border border-slate-300"}`}>
                          {selected && <Check className="w-3 h-3" />}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525252] mt-1">{s.description}</p>
                      <p className="text-[12px] font-bold text-[#EC0101] mt-1.5">
                        {formatMoney(s.price_minor, currency)}{s.pricing_unit === "per_person" ? " /person" : " flat"}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div>
              <h2 className="font-heading text-xl font-bold text-[#111111] mb-4">Step 5 — Select Celebration Theme</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {THEMES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTheme(t)}
                    className={`p-4 rounded-2xl border font-bold text-[14px] ${
                      theme === t ? "border-[#EC0101] bg-[#EC0101]/10 text-[#111111]" : "border-slate-200"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-5">
              <h2 className="font-heading text-xl font-bold text-[#111111]">Step 6 — Food Menu Preference</h2>
              <div className="flex flex-wrap gap-2">
                {["vegetarian", "non_vegetarian", "jain", "vegan", "custom"].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFoodType(f)}
                    className={`px-4 py-2 rounded-full text-[13px] font-semibold capitalize ${
                      foodType === f ? "bg-[#16A34A] text-white" : "bg-neutral-50 text-[#262626]"
                    }`}
                  >
                    {f.replace("_", " ")}
                  </button>
                ))}
              </div>
              <div>
                <p className="text-[12px] font-bold text-[#262626] mb-2">Courses Included</p>
                <div className="flex flex-wrap gap-2">
                  {COURSES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleCourse(c)}
                      className={`px-4 py-2 rounded-xl border text-[13px] font-semibold capitalize ${
                        foodCourses.includes(c) ? "border-[#EC0101] bg-[#EC0101]/10 text-[#EC0101]" : "border-slate-200"
                      }`}
                    >
                      {c.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Any custom song list, cake message, surprise entry notes, or dietary instructions…"
                className="w-full p-3.5 rounded-xl border border-slate-200 text-[13px]"
              />
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <h2 className="font-heading text-xl font-bold text-[#111111]">Step 7 — Complete Package Summary</h2>
              <div className="grid grid-cols-2 gap-3 text-[13px] bg-neutral-50 p-4 rounded-2xl">
                <p><strong>Occasion:</strong> {occasion}</p>
                <p><strong>Theme:</strong> {theme}</p>
                <p><strong>Location:</strong> {city} ({venueType})</p>
                <p><strong>Date:</strong> {eventDate} ({startTime}–{endTime})</p>
                <p><strong>Guests:</strong> {guestCount}</p>
                <p><strong>Food:</strong> {foodType.replace("_", " ")}</p>
              </div>
              <div className="space-y-2 text-[13px]">
                {(estimate?.line_items ?? []).map((li: any, i: number) => (
                  <div key={i} className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-[#262626]">{li.label}</span>
                    <span className="font-semibold">{formatMoney(li.amount_minor, currency)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 8 && (
            <div className="space-y-4">
              <h2 className="font-heading text-xl font-bold text-[#111111]">Step 8 — Confirm or Request Quote</h2>
              <p className="text-[13px] text-[#404040]">
                All party bookings respect property permissions, capacity limits, local noise regulations, and vendor eligibility.
              </p>
              {quoteStatus && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[13px] flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> {quoteStatus}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button type="button" onClick={requestQuote} className="h-12 rounded-xl border-2 border-[#111111] text-[#111111] font-bold text-[14px]">
                  Request Custom Quote
                </button>
                <button type="button" onClick={proceedToCheckout} className="h-12 rounded-xl bg-[#EC0101] hover:bg-[#C40000] text-white font-bold text-[14px]">
                  Proceed to Checkout & Split Pay
                </button>
              </div>
              <button type="button" onClick={() => window.print()} className="text-[12px] font-semibold text-[#EC0101] hover:underline">
                Print / Save Event Itinerary as PDF
              </button>
            </div>
          )}

          {/* Nav Controls */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-[13px] font-semibold inline-flex items-center gap-1 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            {step < 8 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="px-5 py-2.5 rounded-xl bg-[#EC0101] text-white text-[13px] font-bold inline-flex items-center gap-1"
              >
                Next Step <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <span className="text-[12px] font-semibold text-[#16A34A]">Ready to confirm</span>
            )}
          </div>
        </div>

        {/* Live Price Breakdown Card */}
        <aside className="lg:sticky lg:top-28 bg-white rounded-3xl border border-slate-200 shadow-float p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold text-[#111111]">Live Price Summary</h3>
            <Sparkles className="w-4 h-4 text-[#EC0101]" />
          </div>
          {estError && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-[12px]">{estError}</div>}
          {estimate && (
            <div className="space-y-2 text-[13px]">
              <div className="flex justify-between"><span className="text-[#525252]">Venue</span><span className="font-semibold">{formatMoney(estimate.venue_cost_minor, currency)}</span></div>
              <div className="flex justify-between"><span className="text-[#525252]">Decoration</span><span className="font-semibold">{formatMoney(estimate.decoration_cost_minor, currency)}</span></div>
              <div className="flex justify-between"><span className="text-[#525252]">Food ({guestCount} guests)</span><span className="font-semibold">{formatMoney(estimate.food_cost_minor, currency)}</span></div>
              <div className="flex justify-between"><span className="text-[#525252]">Entertainment</span><span className="font-semibold">{formatMoney(estimate.entertainment_cost_minor, currency)}</span></div>
              <div className="flex justify-between"><span className="text-[#525252]">Extra Services</span><span className="font-semibold">{formatMoney(estimate.additional_services_minor, currency)}</span></div>
              <div className="flex justify-between"><span className="text-[#525252]">Platform Fee (3%)</span><span className="font-semibold">{formatMoney(estimate.platform_charges_minor, currency)}</span></div>
              <div className="flex justify-between"><span className="text-[#525252]">GST (18% demo)</span><span className="font-semibold">{formatMoney(estimate.taxes_minor, currency)}</span></div>
              <div className="pt-3 border-t border-slate-100 flex justify-between font-heading text-lg font-extrabold text-[#111111]">
                <span>Total</span>
                <span className="text-[#EC0101]">{formatMoney(estimate.total_minor, currency)}</span>
              </div>
              <div className="p-3 rounded-xl bg-neutral-50 flex justify-between text-[12px]">
                <span className="text-[#404040]">Cost per person</span>
                <span className="font-extrabold text-[#EC0101]">{formatMoney(estimate.per_person_minor, currency)}</span>
              </div>
              <p className="text-[11px] text-[#525252]">Refundable security deposit: {formatMoney(estimate.security_deposit_minor, currency)}</p>
            </div>
          )}
          <button
            type="button"
            disabled={!!estError}
            onClick={proceedToCheckout}
            className="w-full h-11 rounded-xl bg-[#EC0101] hover:bg-[#C40000] disabled:opacity-50 text-white font-bold text-[13px]"
          >
            Checkout This Party
          </button>
        </aside>
      </div>
    </div>
  );
}

export default function PlanPartyPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-[#525252]">Loading party wizard…</div>}>
      <PlanPartyInner />
    </Suspense>
  );
}
