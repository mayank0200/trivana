"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, MapPin, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function TravelBuddiesPage() {
  const { data } = useQuery({ queryKey: ["travel-buddies"], queryFn: () => apiFetch<any>("/groups/directory/buddies") });
  const [requested, setRequested] = useState<number[]>([]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-5 py-8 pb-20 space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16A34A]/12 text-[#15803D] text-[11px] font-bold">
          <ShieldCheck className="w-3.5 h-3.5" /> Opt-In Verified Adult Profiles (Demo)
        </span>
        <h1 className="font-heading text-3xl font-extrabold text-[#111111] mt-2">Find Travel Buddies</h1>
        <p className="text-[14px] text-[#525252]">Match with explorers sharing your destination & vibe. Includes privacy controls, report & block guidelines.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {(data?.items ?? []).map((u: any) => {
          const sent = requested.includes(u.id);
          return (
            <div key={u.id} className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full bg-[#111111] text-white font-bold flex items-center justify-center">
                    {u.full_name.charAt(0)}
                  </span>
                  <div>
                    <p className="font-heading font-bold text-[#111111] flex items-center gap-1">
                      {u.full_name} {u.is_verified && <BadgeCheck className="w-4 h-4 text-[#EC0101]" />}
                    </p>
                    <p className="text-[12px] text-[#525252] inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {u.city}</p>
                  </div>
                </div>
              </div>
              <p className="text-[13px] text-[#404040]">{u.bio}</p>
              <div className="flex flex-wrap gap-1.5">
                {(u.interests ?? []).map((int: string) => (
                  <span key={int} className="px-2 py-0.5 rounded-md bg-neutral-50 text-[11px] font-semibold capitalize text-[#262626]">{int}</span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setRequested((r) => (r.includes(u.id) ? r : [...r, u.id]))}
                className={`w-full py-2 rounded-xl text-[12px] font-bold ${sent ? "bg-emerald-50 text-emerald-700" : "bg-[#EC0101] text-white"}`}
              >
                {sent ? "Connect Request Sent (Demo)" : "Send Join Request"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
