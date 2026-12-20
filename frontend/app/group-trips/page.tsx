"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Plus, Users, Vote } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { SafeImage } from "@/components/SafeImage";

export default function GroupTripsPage() {
  const qc = useQueryClient();
  const { currency, user } = useAppStore();
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("Goa");
  const [groupType, setGroupType] = useState("trip");
  const [budgetInr, setBudgetInr] = useState(60000);
  const [maxMembers, setMaxMembers] = useState(6);

  const { data } = useQuery({
    queryKey: ["groups"],
    queryFn: () => apiFetch<any>("/groups"),
  });

  async function createGroup(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch("/groups", {
      method: "POST",
      body: JSON.stringify({
        title,
        destination,
        group_type: groupType,
        target_budget_minor: budgetInr * 100,
        max_members: maxMembers,
        organizer_name: user?.full_name || "Aarav Demo",
        organizer_email: user?.email || "organizer@trivana.demo",
      }),
    });
    setTitle("");
    setShowCreate(false);
    qc.invalidateQueries({ queryKey: ["groups"] });
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-5 py-8 pb-20 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-extrabold text-[#111111]">Group Trips & Split Expenses</h1>
          <p className="text-[14px] text-[#525252]">Join upcoming groups or launch a private trip with voting, chat & individual payment progress.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="px-5 py-2.5 rounded-full bg-[#EC0101] text-white font-bold text-[13px] inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Create Group
        </button>
      </div>

      {showCreate && (
        <form onSubmit={createGroup} className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Group title (e.g. Goa Reunion)" className="h-11 px-3 rounded-xl border border-slate-200 text-[13px] lg:col-span-2" />
          <input required value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Destination" className="h-11 px-3 rounded-xl border border-slate-200 text-[13px]" />
          <select value={groupType} onChange={(e) => setGroupType(e.target.value)} className="h-11 px-3 rounded-xl border border-slate-200 text-[13px]">
            <option value="trip">Group Trip</option>
            <option value="party">Group Party</option>
          </select>
          <button type="submit" className="h-11 rounded-xl bg-[#EC0101] text-white font-bold text-[13px]">Launch Group</button>
          <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap gap-4 text-[12px] text-[#404040]">
            <label>Total Budget (₹): <input type="number" value={budgetInr} onChange={(e) => setBudgetInr(Number(e.target.value))} className="ml-1 w-28 h-8 px-2 rounded-lg border border-slate-200" /></label>
            <label>Max Members: <input type="number" min={2} max={30} value={maxMembers} onChange={(e) => setMaxMembers(Number(e.target.value))} className="ml-1 w-16 h-8 px-2 rounded-lg border border-slate-200" /></label>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {(data?.items ?? []).map((g: any) => (
          <Link key={g.id} href={`/group-trips/${g.id}`} className="group bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden hover:border-[#EC0101] transition-all flex flex-col">
            <div className="h-44 overflow-hidden">
              <SafeImage src={g.cover_image_url} alt={g.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#DC2626]/12 text-[#B91C1C] text-[10px] font-bold uppercase">
                  <BadgeCheck className="w-3 h-3" /> {g.group_type} · Code {g.invite_code}
                </span>
                <h2 className="font-heading text-lg font-bold text-[#111111] mt-2">{g.title}</h2>
                <p className="text-[12px] text-[#525252] mt-1">{g.destination} · {g.travel_dates_text}</p>
                <p className="text-[13px] text-[#404040] mt-2 line-clamp-2">{g.description}</p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[12px] font-semibold">
                <span className="inline-flex items-center gap-1 text-[#262626]"><Users className="w-3.5 h-3.5 text-[#EC0101]" /> {g.member_count}/{g.max_members}</span>
                <span className="inline-flex items-center gap-1 text-[#EC0101]"><Vote className="w-3.5 h-3.5" /> {formatMoney(g.target_budget_minor, currency)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
