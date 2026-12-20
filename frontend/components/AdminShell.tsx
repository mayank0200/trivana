"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Building2, CreditCard, LayoutDashboard, ShieldAlert, Store, TicketCheck, Users } from "lucide-react";
import { useAppStore } from "@/lib/store";

const NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Bookings", href: "/admin/bookings", icon: TicketCheck },
  { label: "Properties", href: "/admin/properties", icon: Building2 },
  { label: "Vendors", href: "/admin/vendors", icon: Store },
  { label: "Payments & Logs", href: "/admin/payments", icon: CreditCard },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
];

export function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const user = useAppStore((s) => s.user);

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-3">
        <ShieldAlert className="w-10 h-10 text-[#EC0101] mx-auto" />
        <h1 className="font-heading text-2xl font-extrabold text-[#111111]">Admin Authorization Required</h1>
        <p className="text-[13px] text-[#525252]">Demo login: admin@trivana.demo / Admin@123</p>
        <Link href="/login" className="inline-block px-6 py-2.5 rounded-full bg-[#111111] text-white font-bold text-[13px]">Sign In as Admin</Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-5 py-8 pb-20 flex flex-col lg:flex-row gap-6">
      <aside className="lg:w-60 shrink-0 bg-white rounded-2xl border border-slate-200 shadow-card p-3 h-fit lg:sticky lg:top-28">
        <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#525252]">TRIVANA Admin</p>
        <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
          {NAV.map((n) => {
            const Icon = n.icon;
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`shrink-0 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-colors ${
                  active ? "bg-[#111111] text-white" : "text-[#404040] hover:bg-neutral-50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex-1 min-w-0 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111]">{title}</h1>
          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#16A34A]/15 text-[#15803D]">Live DB Metrics</span>
        </div>
        {children}
      </div>
    </div>
  );
}
