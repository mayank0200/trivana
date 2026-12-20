"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Award, Briefcase, Heart, PartyPopper, Users } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function CustomerDashboardPage() {
  const { user, currency } = useAppStore();
  const { data } = useQuery({
    queryKey: ["cust-dashboard", user?.id],
    queryFn: () => apiFetch<any>("/dashboard/customer"),
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-heading text-2xl font-extrabold text-[#111111]">Sign in to access your Dashboard</h1>
        <p className="text-[13px] text-[#525252]">Use demo login: customer@trivana.demo / Trivana@123</p>
        <Link href="/login" className="inline-block px-6 py-3 rounded-full bg-[#EC0101] text-white font-bold text-[14px]">Sign In</Link>
      </div>
    );
  }

  const stats = data?.stats ?? { total_bookings: 0, upcoming_trips: 0, party_bookings: 0, loyalty_points: user.loyalty_points };

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-5 py-8 pb-20 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-extrabold text-[#111111]">Welcome, {user.full_name}</h1>
          <p className="text-[13px] text-[#525252]">{user.email} · Referral Code: <strong className="font-mono text-[#EC0101]">{user.referral_code}</strong></p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/bookings" className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-[13px] font-semibold">My Bookings</Link>
          <Link href="/dashboard/groups" className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-[13px] font-semibold">Groups</Link>
          <Link href="/dashboard/payments" className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-[13px] font-semibold">Payments</Link>
          <Link href="/dashboard/profile" className="px-4 py-2 rounded-xl bg-[#111111] text-white text-[13px] font-semibold">Profile</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Bookings", val: stats.total_bookings, icon: Briefcase, color: "text-[#EC0101]" },
          { label: "Upcoming Trips", val: stats.upcoming_trips, icon: Heart, color: "text-[#16A34A]" },
          { label: "Party Bookings", val: stats.party_bookings, icon: PartyPopper, color: "text-[#EC0101]" },
          { label: "Loyalty Points", val: stats.loyalty_points, icon: Award, color: "text-[#DC2626]" },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white rounded-2xl border border-slate-200 shadow-card p-5">
              <Icon className={`w-5 h-5 ${k.color}`} />
              <p className="font-heading text-3xl font-extrabold text-[#111111] mt-2">{k.val}</p>
              <p className="text-[12px] text-[#525252]">{k.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-bold text-[#111111]">Recent Bookings</h2>
            <Link href="/dashboard/bookings" className="text-[12px] font-semibold text-[#EC0101]">View all</Link>
          </div>
          <div className="space-y-3">
            {(data?.bookings ?? []).slice(0, 5).map((b: any) => (
              <Link key={b.id} href={`/booking-confirmation/${b.id}`} className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-neutral-50 hover:bg-slate-100 transition-colors">
                <div>
                  <p className="font-bold text-[14px] text-[#111111]">{b.title}</p>
                  <p className="text-[11px] text-[#525252]">{b.reference_code} · {b.booking_type} · {b.check_in_date || "Flexible"}</p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-[#111111]">{formatMoney(b.total_minor, currency)}</p>
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#EC0101]/10 text-[#EC0101]">{b.status}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5">
            <h2 className="font-heading text-base font-bold text-[#111111] mb-3">Notifications</h2>
            <div className="space-y-2.5 text-[12px]">
              {(data?.notifications ?? []).map((n: any) => (
                <div key={n.id} className="p-3 rounded-xl bg-neutral-50">
                  <p className="font-bold text-[#111111]">{n.title}</p>
                  <p className="text-[#525252] mt-0.5">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5">
            <h2 className="font-heading text-base font-bold text-[#111111] mb-3">Loyalty Ledger</h2>
            <div className="space-y-2 text-[12px]">
              {(data?.loyalty ?? []).map((l: any) => (
                <div key={l.id} className="flex justify-between">
                  <span className="text-[#404040] truncate pr-2">{l.description}</span>
                  <span className="font-bold text-[#16A34A] shrink-0">+{l.points}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
