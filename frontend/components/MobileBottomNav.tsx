"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Compass, Home, Sparkles, User } from "lucide-react";

const ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Explore", href: "/search", icon: Compass },
  { label: "AI", href: "/ai-planner", icon: Sparkles, highlight: true },
  { label: "My Trips", href: "/dashboard/bookings", icon: Briefcase },
  { label: "Profile", href: "/dashboard", icon: User },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 pb-[env(safe-area-inset-bottom)] no-print"
    >
      <div className="grid grid-cols-5 h-16 items-center">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          if (item.highlight) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center -mt-4"
              >
                <span className="w-12 h-12 rounded-2xl bg-[#EC0101] text-white shadow-lg shadow-[#EC0101]/35 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </span>
                <span className="text-[10px] font-bold text-[#EC0101] mt-0.5">{item.label}</span>
              </Link>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                active ? "text-[#EC0101]" : "text-[#525252]"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
