"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function ProfileSettingsPage() {
  const { user, setUser } = useAppStore();
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [city, setCity] = useState(user?.city || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [saved, setSaved] = useState(false);

  if (!user) return <div className="p-16 text-center text-[#525252]">Please sign in first.</div>;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch<any>("/auth/profile", {
      method: "PATCH",
      body: JSON.stringify({ full_name: fullName, city, bio }),
    });
    setUser(res.user);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10 pb-20">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-8 space-y-5">
        <h1 className="font-heading text-2xl font-extrabold text-[#111111]">Profile & Preferences</h1>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="block text-[12px] font-bold text-[#262626] mb-1">Full Name</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-[#262626] mb-1">Home City</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-[#262626] mb-1">Bio</label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="w-full p-3 rounded-xl border border-slate-200" />
          </div>
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#EC0101] text-white font-bold text-[13px]">
            {saved ? "Saved!" : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
