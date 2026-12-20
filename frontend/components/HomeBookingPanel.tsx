"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BedDouble,
  Bus,
  Car,
  Compass,
  Home,
  Map,
  PartyPopper,
  Plane,
  Search,
  TrainFront,
} from "lucide-react";

type TabId =
  | "hotels"
  | "flights"
  | "villas"
  | "trips"
  | "parties"
  | "trains"
  | "buses"
  | "cabs"
  | "experiences";

const TABS: { id: TabId; label: string; icon: any }[] = [
  { id: "flights", label: "Flights", icon: Plane },
  { id: "hotels", label: "Hotels", icon: BedDouble },
  { id: "villas", label: "Villas", icon: Home },
  { id: "trips", label: "Trips", icon: Map },
  { id: "parties", label: "Parties", icon: PartyPopper },
  { id: "trains", label: "Trains", icon: TrainFront },
  { id: "buses", label: "Buses", icon: Bus },
  { id: "cabs", label: "Cabs", icon: Car },
  { id: "experiences", label: "Experiences", icon: Compass },
];

export function HomeBookingPanel() {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("hotels");

  // Shared fields
  const [destination, setDestination] = useState("Goa");
  const [origin, setOrigin] = useState("Delhi");
  const [checkIn, setCheckIn] = useState("2027-01-15");
  const [checkOut, setCheckOut] = useState("2027-01-18");
  const [guests, setGuests] = useState("2");
  const [rooms, setRooms] = useState("1");
  const [tripType, setTripType] = useState("one_way");
  const [travelClass, setTravelClass] = useState("Economy");
  const [partyType, setPartyType] = useState("Birthday Party");
  const [budget, setBudget] = useState("50000");
  const [venueType, setVenueType] = useState("villa");
  const [stayRequired, setStayRequired] = useState(true);
  const [pkgCategory, setPkgCategory] = useState("friends");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (tab === "hotels") {
      router.push(`/search?city=${encodeURIComponent(destination)}&property_type=hotel&guests=${guests}&check_in=${checkIn}&check_out=${checkOut}`);
    } else if (tab === "villas") {
      router.push(`/search?city=${encodeURIComponent(destination)}&property_type=villa&guests=${guests}&check_in=${checkIn}&check_out=${checkOut}`);
    } else if (tab === "flights") {
      router.push(`/flights?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&class=${encodeURIComponent(travelClass)}`);
    } else if (tab === "trains") {
      router.push(`/trains?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`);
    } else if (tab === "buses") {
      router.push(`/buses?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`);
    } else if (tab === "cabs") {
      router.push(`/cabs?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`);
    } else if (tab === "parties") {
      router.push(`/plan-party?city=${encodeURIComponent(destination)}&occasion=${encodeURIComponent(partyType)}&guests=${guests}&venue=${venueType}&budget=${budget}`);
    } else if (tab === "trips") {
      router.push(`/trip-planner?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travellers=${guests}&budget=${budget}&category=${pkgCategory}`);
    } else {
      router.push(`/experiences?city=${encodeURIComponent(destination)}`);
    }
  }

  return (
    <div className="bg-white rounded-3xl shadow-float border border-slate-200/70 p-4 sm:p-6 max-w-6xl mx-auto">
      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-4 mb-4 border-b border-slate-100">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-[13px] font-semibold transition-all whitespace-nowrap ${
                active
                  ? "bg-[#EC0101] text-white shadow-md shadow-[#EC0101]/25"
                  : "text-[#404040] hover:bg-slate-100 hover:text-[#111111]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Flight sub-options */}
      {tab === "flights" && (
        <div className="flex flex-wrap items-center gap-4 mb-3 text-[12px] font-semibold text-[#262626]">
          {[
            ["one_way", "One Way"],
            ["round_trip", "Round Trip"],
            ["multi_city", "Multi City"],
          ].map(([id, label]) => (
            <label key={id} className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="flightType"
                checked={tripType === id}
                onChange={() => setTripType(id)}
                className="accent-[#EC0101]"
              />
              {label}
            </label>
          ))}
        </div>
      )}

      {/* Dynamic Input Grid */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        {(tab === "flights" || tab === "trains" || tab === "buses" || tab === "cabs" || tab === "trips") && (
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">From</label>
            <input
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="City"
              className="w-full h-12 px-3.5 rounded-xl border border-slate-200 bg-neutral-50/70 text-[14px] font-semibold text-[#111111] focus:outline-none focus:border-[#EC0101] focus:bg-white"
            />
          </div>
        )}

        <div className={tab === "parties" ? "lg:col-span-2" : tab === "experiences" ? "lg:col-span-7" : "lg:col-span-3"}>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">
            {tab === "parties" ? "City / Destination" : "Destination"}
          </label>
          <input
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Where to?"
            className="w-full h-12 px-3.5 rounded-xl border border-slate-200 bg-neutral-50/70 text-[14px] font-semibold text-[#111111] focus:outline-none focus:border-[#EC0101] focus:bg-white"
          />
        </div>

        {(tab === "hotels" || tab === "villas") && (
          <>
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">Check-in</label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold text-[#111111] focus:outline-none focus:border-[#EC0101] focus:bg-white"
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">Check-out</label>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold text-[#111111] focus:outline-none focus:border-[#EC0101] focus:bg-white"
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">Guests & Rooms</label>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-1/2 h-12 px-2.5 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold text-center"
                  title="Guests"
                />
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={rooms}
                  onChange={(e) => setRooms(e.target.value)}
                  className="w-1/2 h-12 px-2.5 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold text-center"
                  title="Rooms"
                />
              </div>
            </div>
          </>
        )}

        {(tab === "flights" || tab === "trains" || tab === "buses" || tab === "cabs") && (
          <>
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">Departure</label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold"
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">
                {tab === "flights" ? "Class" : "Travellers"}
              </label>
              {tab === "flights" ? (
                <select
                  value={travelClass}
                  onChange={(e) => setTravelClass(e.target.value)}
                  className="w-full h-12 px-3 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold"
                >
                  <option value="Economy">Economy</option>
                  <option value="Premium Economy">Premium Economy</option>
                  <option value="Business">Business</option>
                </select>
              ) : (
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full h-12 px-3 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold"
                />
              )}
            </div>
          </>
        )}

        {tab === "parties" && (
          <>
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">Party Type</label>
              <select
                value={partyType}
                onChange={(e) => setPartyType(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold"
              >
                <option>Birthday Party</option>
                <option>Pool Party</option>
                <option>Bachelor Party</option>
                <option>Anniversary</option>
                <option>Corporate Event</option>
                <option>Surprise Party</option>
              </select>
            </div>
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">Venue</label>
              <select
                value={venueType}
                onChange={(e) => setVenueType(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold"
              >
                <option value="villa">Private Villa</option>
                <option value="rooftop">Rooftop</option>
                <option value="farmhouse">Farmhouse</option>
                <option value="resort">Resort</option>
                <option value="beach">Beach Venue</option>
              </select>
            </div>
            <div className="lg:col-span-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">Guests</label>
              <input
                type="number"
                min={5}
                max={300}
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="w-full h-12 px-2.5 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold text-center"
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">Budget (₹)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step={5000}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full h-12 px-3 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold"
                />
              </div>
            </div>
          </>
        )}

        {tab === "trips" && (
          <>
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">Budget (₹)</label>
              <input
                type="number"
                step={5000}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold"
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">Trip Type</label>
              <select
                value={pkgCategory}
                onChange={(e) => setPkgCategory(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold capitalize"
              >
                <option value="friends">Friends</option>
                <option value="couple">Couple</option>
                <option value="family">Family</option>
                <option value="honeymoon">Honeymoon</option>
                <option value="adventure">Adventure</option>
                <option value="luxury">Luxury</option>
                <option value="solo">Solo</option>
              </select>
            </div>
          </>
        )}

        {tab === "experiences" && (
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-1">Date</label>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full h-12 px-3 rounded-xl border border-slate-200 bg-neutral-50/70 text-[13px] font-semibold"
            />
          </div>
        )}

        <div className="lg:col-span-3">
          <button
            type="submit"
            className={`w-full h-12 rounded-xl font-bold text-[14px] text-white inline-flex items-center justify-center gap-2 shadow-md transition-all ${
              tab === "parties"
                ? "bg-[#EC0101] hover:bg-[#C40000] shadow-[#EC0101]/25"
                : "bg-[#EC0101] hover:bg-[#C40000] shadow-[#EC0101]/25"
            }`}
          >
            <Search className="w-4 h-4" />
            {tab === "parties"
              ? "Search Parties"
              : tab === "trips"
              ? "Search Packages"
              : "Search"}
          </button>
        </div>

        {tab === "parties" && (
          <div className="sm:col-span-2 lg:col-span-12 pt-1 flex items-center gap-2 text-[12px] text-[#404040]">
            <input
              id="stayReq"
              type="checkbox"
              checked={stayRequired}
              onChange={(e) => setStayRequired(e.target.checked)}
              className="accent-[#EC0101]"
            />
            <label htmlFor="stayReq" className="cursor-pointer">
              Include overnight stay option with venue
            </label>
          </div>
        )}
      </form>
    </div>
  );
}
