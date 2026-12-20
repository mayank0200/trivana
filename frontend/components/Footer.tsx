"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandLogo } from "./BrandLogo";
import { Mail, Smartphone, CheckCircle2 } from "lucide-react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function onSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    setSubscribed(true);
    setEmail("");
  }

  return (
    <footer className="dark-dot-surface text-neutral-300 pt-14 pb-24 md:pb-12 no-print border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          <div className="lg:col-span-2 space-y-4">
            <BrandLogo dark />
            <p className="text-[14px] text-slate-300 max-w-md leading-relaxed">
              From booking your journey to organizing your celebration, everything in one platform.
              Discover curated stays, seamless transport, instant party venues, group splits, and TRIVA AI planning.
            </p>
            <form onSubmit={onSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md pt-2">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email for travel & party drops"
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-slate-400 text-[13px] focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-5 rounded-xl bg-[#EC0101] hover:bg-[#C40000] text-white text-[13px] font-semibold transition-colors whitespace-nowrap"
              >
                {subscribed ? "Subscribed!" : "Subscribe"}
              </button>
            </form>
            {subscribed && (
              <p className="inline-flex items-center gap-1.5 text-[12px] text-[#16A34A]">
                <CheckCircle2 className="w-4 h-4" /> You are subscribed to TRIVANA demo travel alerts.
              </p>
            )}
          </div>

          <div>
            <h3 className="text-white font-heading font-bold text-[14px] mb-3.5">Explore</h3>
            <ul className="space-y-2.5 text-[13px]">
              <li><Link href="/hotels" className="hover:text-white">Hotels & Resorts</Link></li>
              <li><Link href="/villas" className="hover:text-white">Private Villas</Link></li>
              <li><Link href="/holiday-packages" className="hover:text-white">Holiday Packages</Link></li>
              <li><Link href="/parties" className="hover:text-white">Parties & Celebrations</Link></li>
              <li><Link href="/party-now" className="hover:text-white">Party Now (Tonight)</Link></li>
              <li><Link href="/experiences" className="hover:text-white">Experiences</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-heading font-bold text-[14px] mb-3.5">Company & Partners</h3>
            <ul className="space-y-2.5 text-[13px]">
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link href="/help" className="hover:text-white">Help Center</Link></li>
              <li><Link href="/partner" className="hover:text-white">List Your Property</Link></li>
              <li><Link href="/vendor" className="hover:text-white">Become a Vendor</Link></li>
              <li><Link href="/student-pass" className="hover:text-white">Student Travel Pass</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-heading font-bold text-[14px] mb-3.5">Policies & App</h3>
            <ul className="space-y-2.5 text-[13px]">
              <li><Link href="/cancellation-policy" className="hover:text-white">Cancellation Policy</Link></li>
              <li><Link href="/refund-policy" className="hover:text-white">Refund Policy</Link></li>
              <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms & Conditions</Link></li>
            </ul>
            <div className="mt-5 p-3 rounded-xl bg-white/8 border border-white/10 inline-flex items-center gap-2.5">
              <Smartphone className="w-5 h-5 text-[#DC2626]" />
              <div className="text-[11px] leading-tight">
                <p className="text-white font-semibold">Mobile Web / PWA</p>
                <p className="text-slate-400">Install to Home Screen</p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[12px] text-slate-400">
          <p>© 2026 TRIVANA Technologies (Development Demo). All sample inventory & offers are labeled.</p>
          <div className="flex flex-wrap items-center gap-2">
            {["UPI", "Razorpay Sandbox", "Stripe Sandbox", "Visa / Mastercard", "Net Banking"].map((m) => (
              <span key={m} className="px-2.5 py-1 rounded-md bg-white/8 text-slate-200 text-[11px] font-medium">
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
