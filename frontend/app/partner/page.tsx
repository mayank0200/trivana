import Link from "next/link";
import { Building2, Calendar, TrendingUp } from "lucide-react";

export default function PartnerLandingPage() {
  return (
    <div className="max-w-[1100px] mx-auto px-4 py-14 pb-20 space-y-10">
      <div className="bg-[#111111] text-white rounded-3xl p-8 sm:p-12">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">TRIVANA Partner Portal</span>
        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold mt-2">List Your Property & Earn More</h1>
        <p className="text-[15px] text-slate-300 max-w-2xl mt-3">
          Hotels, private villas, farmhouses & resorts — manage availability, dynamic pricing, party permissions, security deposits, and verified bookings in one portal.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/partner/dashboard" className="px-6 py-3 rounded-full bg-[#EC0101] text-white font-bold text-[14px]">Open Partner Dashboard</Link>
          <Link href="/signup" className="px-6 py-3 rounded-full bg-white/15 border border-white/25 text-white font-bold text-[14px]">Register as Property Owner</Link>
        </div>
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {[
          { icon: Building2, title: "Stays + Events Revenue", desc: "Toggle party permissions and charge separate event fees & deposits." },
          { icon: Calendar, title: "Smart Availability Control", desc: "Block dates instantly and manage booking requests cleanly." },
          { icon: TrendingUp, title: "Admin-Verified Trust", desc: "Every listing goes through admin verification before going live." },
        ].map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
              <Icon className="w-6 h-6 text-[#EC0101]" />
              <h2 className="font-heading font-bold text-[#111111] mt-3">{f.title}</h2>
              <p className="text-[13px] text-[#525252] mt-1">{f.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
