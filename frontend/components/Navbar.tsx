"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  Globe,
  Heart,
  LogOut,
  Menu,
  Sparkles,
  User,
  X,
  Briefcase,
  LayoutDashboard,
  ShieldCheck,
  Store,
  Building2,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { apiFetch, DEMO_MODE, setStoredToken } from "@/lib/api";
import { CurrencyCode, LanguageCode, useAppStore } from "@/lib/store";

const MAIN_LINKS = [
  { label: "Flights", href: "/flights" },
  { label: "Hotels", href: "/hotels" },
  { label: "Villas", href: "/villas" },
  { label: "Packages", href: "/holiday-packages" },
  { label: "Trains", href: "/trains" },
  { label: "Buses", href: "/buses" },
  { label: "Cabs", href: "/cabs" },
  { label: "Parties", href: "/parties" },
  { label: "Experiences", href: "/experiences" },
];

const MORE_LINKS = [
  { label: "Party Now (Tonight)", href: "/party-now" },
  { label: "8-Step Party Planner", href: "/plan-party" },
  { label: "Trip Planner", href: "/trip-planner" },
  { label: "Domestic Escapes", href: "/domestic" },
  { label: "International Holidays", href: "/international" },
  { label: "Group Trips & Split", href: "/group-trips" },
  { label: "Find Travel Buddies", href: "/travel-buddies" },
  { label: "Mystery Trip", href: "/mystery-trip" },
  { label: "Student Travel Pass", href: "/student-pass" },
  { label: "Exclusive Offers", href: "/offers" },
  { label: "Resorts", href: "/resorts" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, setUser, currency, setCurrency, language, setLanguage, wishlistKeys } = useAppStore();
  const [moreOpen, setMoreOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setStoredToken(null);
    setUser(null);
    setProfileOpen(false);
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_12px_rgba(7,27,61,0.04)]">
      {/* Compact utility strip */}
      <div className="hidden lg:block bg-[#111111] text-slate-200 text-[11px]">
        <div className="max-w-[1440px] mx-auto px-5 h-7 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="font-medium text-white">One Platform. Endless Experiences.</span>
            {DEMO_MODE && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EC0101]/25 text-red-200 border border-[#EC0101]/40 px-2 py-0.5 text-[10px] font-semibold tracking-wide">
                DEMO MODE · Sandbox Inventory & Payments
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <Link href="/partner" className="hover:text-white transition-colors">
              List Your Property
            </Link>
            <Link href="/vendor" className="hover:text-white transition-colors">
              Become a Partner
            </Link>
            <Link href="/offers" className="hover:text-white transition-colors">
              Offers
            </Link>
            <Link href="/help" className="hover:text-white transition-colors">
              Help
            </Link>
          </div>
        </div>
      </div>

      {/* Main sticky bar */}
      <div className="max-w-[1440px] mx-auto px-4 lg:px-5 h-16 flex items-center justify-between gap-3">
        <BrandLogo />

        {/* Center Nav */}
        <nav className="hidden xl:flex items-center gap-0.5" aria-label="Main navigation">
          {MAIN_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "text-[#EC0101] bg-[#EC0101]/8"
                    : "text-[#262626] hover:text-[#EC0101] hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div
            className="relative"
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={() => setMoreOpen(false)}
          >
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#262626] hover:text-[#EC0101] hover:bg-slate-50 transition-colors"
            >
              More <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {moreOpen && (
              <div className="absolute left-0 top-full pt-1 w-60 z-50">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-float p-2 grid gap-0.5">
                  {MORE_LINKS.map((m) => (
                    <Link
                      key={m.href}
                      href={m.href}
                      onClick={() => setMoreOpen(false)}
                      className="px-3 py-2 rounded-xl text-[13px] font-medium text-[#262626] hover:bg-neutral-50 hover:text-[#EC0101] transition-colors"
                    >
                      {m.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <Link
            href="/ai-planner"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EC0101] hover:bg-[#C40000] text-white text-[13px] font-semibold shadow-sm shadow-[#EC0101]/25 transition-all whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Planner
          </Link>

          <Link
            href="/dashboard/bookings"
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#262626] hover:bg-slate-100 whitespace-nowrap"
          >
            <Briefcase className="w-4 h-4 text-[#525252]" />
            <span className="hidden 2xl:inline">My Trips</span>
          </Link>

          <Link
            href="/wishlist"
            className="relative hidden md:inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-slate-100 text-[#262626]"
            aria-label="Wishlist"
          >
            <Heart className="w-4 h-4" />
            {wishlistKeys.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#EC0101] text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistKeys.length}
              </span>
            )}
          </Link>

          {/* Currency & Language compact selectors */}
          <div className="hidden lg:flex items-center gap-1 border border-slate-200 rounded-full px-2.5 py-1 bg-slate-50/70">
            <Globe className="w-3.5 h-3.5 text-[#525252]" />
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="bg-transparent text-[12px] font-medium text-[#262626] focus:outline-none cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
              <option value="hinglish">Hinglish</option>
            </select>
            <span className="text-slate-300">|</span>
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent text-[12px] font-semibold text-[#111111] focus:outline-none cursor-pointer"
            >
              <option value="INR">INR ₹</option>
              <option value="USD">USD $</option>
              <option value="EUR">EUR €</option>
              <option value="GBP">GBP £</option>
              <option value="AED">AED</option>
            </select>
          </div>

          {/* Auth / Profile */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 hover:border-[#EC0101]/40 bg-white transition-colors"
              >
                <span className="w-7 h-7 rounded-full bg-[#111111] text-white text-[12px] font-bold flex items-center justify-center">
                  {user.full_name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden sm:inline text-[13px] font-semibold text-[#111111] max-w-[96px] truncate">
                  {user.full_name.split(" ")[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#525252]" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 bg-white rounded-2xl border border-slate-200 shadow-float p-2 z-50">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-[13px] font-bold text-[#111111] truncate">{user.full_name}</p>
                    <p className="text-[11px] text-[#525252] truncate">{user.email}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#EC0101]/10 text-[#EC0101] text-[10px] font-bold uppercase">
                      {user.role} · {user.loyalty_points} pts
                    </span>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] text-[#262626] hover:bg-neutral-50"
                  >
                    <LayoutDashboard className="w-4 h-4" /> My Dashboard
                  </Link>
                  <Link
                    href="/dashboard/bookings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] text-[#262626] hover:bg-neutral-50"
                  >
                    <Briefcase className="w-4 h-4" /> My Trips & Bookings
                  </Link>
                  {(user.role === "partner" || user.role === "admin") && (
                    <Link
                      href="/partner/dashboard"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] text-[#262626] hover:bg-neutral-50"
                    >
                      <Building2 className="w-4 h-4" /> Partner Portal
                    </Link>
                  )}
                  {(user.role === "vendor" || user.role === "admin") && (
                    <Link
                      href="/vendor/dashboard"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] text-[#262626] hover:bg-neutral-50"
                    >
                      <Store className="w-4 h-4" /> Vendor Portal
                    </Link>
                  )}
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-semibold text-[#EC0101] hover:bg-[#EC0101]/5"
                    >
                      <ShieldCheck className="w-4 h-4" /> Admin Console
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] text-rose-600 hover:bg-rose-50 mt-1"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#EC0101]/30 text-[#EC0101] text-[13px] font-semibold hover:bg-[#EC0101]/5 transition-colors whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5" /> Login
              </Link>
              <Link
                href="/signup"
                className="hidden sm:inline-flex items-center px-4 py-2 rounded-full bg-[#111111] text-white text-[13px] font-semibold hover:bg-[#1F1F1F] transition-colors whitespace-nowrap"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-[#111111]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-white border-t border-slate-200 px-4 py-4 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2 mb-4">
            {[...MAIN_LINKS, ...MORE_LINKS.slice(0, 7)].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-neutral-50 text-[13px] font-medium text-[#111111] hover:text-[#EC0101]"
              >
                {l.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
            <Link href="/ai-planner" onClick={() => setMobileOpen(false)} className="px-4 py-2 rounded-full bg-[#EC0101] text-white text-[13px] font-semibold">
              TRIVA AI Planner
            </Link>
            <Link href="/partner" onClick={() => setMobileOpen(false)} className="px-4 py-2 rounded-full border border-slate-200 text-[13px] font-medium">
              List Property
            </Link>
            <Link href="/vendor" onClick={() => setMobileOpen(false)} className="px-4 py-2 rounded-full border border-slate-200 text-[13px] font-medium">
              Vendor Portal
            </Link>
            <Link href="/admin" onClick={() => setMobileOpen(false)} className="px-4 py-2 rounded-full border border-slate-200 text-[13px] font-medium">
              Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
