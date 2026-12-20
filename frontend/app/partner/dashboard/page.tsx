"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function PartnerDashboardPage() {
  const qc = useQueryClient();
  const { user, currency } = useAppStore();
  const [name, setName] = useState("");
  const [city, setCity] = useState("Goa");
  const [type, setType] = useState("villa");
  const [priceInr, setPriceInr] = useState(14999);
  const [partyAllowed, setPartyAllowed] = useState(true);
  const [msg, setMsg] = useState("");

  const { data, error } = useQuery({
    queryKey: ["partner-dashboard", user?.id],
    queryFn: () => apiFetch<any>("/partner/dashboard"),
    enabled: !!user && (user.role === "partner" || user.role === "admin"),
  });

  if (!user || (user.role !== "partner" && user.role !== "admin")) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-3">
        <h1 className="font-heading text-2xl font-extrabold text-[#111111]">Property Owner Access Required</h1>
        <p className="text-[13px] text-[#525252]">Demo login: partner@trivana.demo / Trivana@123</p>
        <Link href="/login" className="inline-block px-6 py-2.5 rounded-full bg-[#EC0101] text-white font-bold">Sign In</Link>
      </div>
    );
  }

  async function addProperty(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch("/partner/properties", {
      method: "POST",
      body: JSON.stringify({
        name,
        city,
        property_type: type,
        price_per_night_minor: priceInr * 100,
        party_allowed: partyAllowed,
      }),
    });
    setName("");
    setMsg("Property submitted for admin verification!");
    qc.invalidateQueries({ queryKey: ["partner-dashboard", user?.id] });
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-5 py-8 pb-20 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-extrabold text-[#111111]">Property Owner Portal</h1>
          <p className="text-[13px] text-[#525252]">{data?.partner?.business_name} · Status: <strong className="uppercase text-[#16A34A]">{data?.partner?.verification_status}</strong></p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl px-5 py-3 shadow-card">
          <p className="text-[11px] text-[#525252]">Demo Earnings</p>
          <p className="font-heading text-xl font-extrabold text-[#111111]">{formatMoney(data?.partner?.total_earnings_minor, currency)}</p>
        </div>
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-[13px]">{(error as Error).message}</div>}

      <form onSubmit={addProperty} className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div className="lg:col-span-2">
          <label className="block text-[11px] font-bold text-[#525252] mb-1">Property Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sunset Cove Villa" className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px]" />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#525252] mb-1">City</label>
          <input required value={city} onChange={(e) => setCity(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px]" />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#525252] mb-1">Rate / Night (₹)</label>
          <input type="number" value={priceInr} onChange={(e) => setPriceInr(Number(e.target.value))} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px]" />
        </div>
        <button type="submit" className="h-10 rounded-xl bg-[#EC0101] text-white font-bold text-[13px] inline-flex items-center justify-center gap-1">
          <Plus className="w-4 h-4" /> Add Listing
        </button>
        <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap gap-4 text-[12px]">
          <select value={type} onChange={(e) => setType(e.target.value)} className="h-8 px-2 rounded-lg border border-slate-200">
            <option value="villa">Villa</option><option value="hotel">Hotel</option><option value="resort">Resort</option>
          </select>
          <label className="inline-flex items-center gap-1.5 font-semibold"><input type="checkbox" checked={partyAllowed} onChange={(e) => setPartyAllowed(e.target.checked)} className="accent-[#EC0101]" /> Party Allowed</label>
          {msg && <span className="text-[#16A34A] font-semibold">{msg}</span>}
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h2 className="font-heading text-lg font-bold text-[#111111] mb-4">Your Listed Properties ({data?.properties?.length ?? 0})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px] text-left">
            <thead className="text-[11px] uppercase text-[#525252] border-b border-slate-200">
              <tr><th className="py-2 pr-4">Property</th><th className="py-2 pr-4">City</th><th className="py-2 pr-4">Rate</th><th className="py-2 pr-4">Party</th><th className="py-2">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data?.properties ?? []).slice(0, 15).map((p: any) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4 font-bold text-[#111111]">{p.name}</td>
                  <td className="py-3 pr-4">{p.city}</td>
                  <td className="py-3 pr-4">{formatMoney(p.price_per_night_minor, currency)}</td>
                  <td className="py-3 pr-4">{p.party_allowed ? "Allowed" : "Quiet"}</td>
                  <td className="py-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${p.verification_status === "approved" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{p.verification_status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
