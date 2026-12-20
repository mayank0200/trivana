"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Loader2, ShieldCheck, Tag, Users } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function CheckoutPage() {
  const router = useRouter();
  const { checkoutDraft, currency, user } = useAppStore();
  const [coupon, setCoupon] = useState("");
  const [gateway, setGateway] = useState<"razorpay" | "stripe">("razorpay");
  const [method, setMethod] = useState("upi");
  const [guestName, setGuestName] = useState(user?.full_name || "");
  const [guestEmail, setGuestEmail] = useState(user?.email || "");
  const [guestPhone, setGuestPhone] = useState(user?.phone || "");
  const [splitEnabled, setSplitEnabled] = useState(false);
  const [splitCount, setSplitCount] = useState(2);
  const [specialRequests, setSpecialRequests] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!checkoutDraft) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-heading text-2xl font-extrabold text-[#111111]">Your Unified Checkout is Empty</h1>
        <p className="text-[14px] text-[#525252]">Select any hotel, villa, flight, package, experience, or party bundle to start checkout.</p>
        <Link href="/search" className="inline-block px-6 py-3 rounded-full bg-[#EC0101] text-white font-bold text-[14px]">
          Explore Stays & Trips
        </Link>
      </div>
    );
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const splitMembers = splitEnabled
        ? Array.from({ length: splitCount }).map((_, idx) => ({
            name: idx === 0 ? guestName || user.full_name : `Friend ${idx + 1}`,
            email: idx === 0 ? guestEmail || user.email : `friend${idx + 1}@trivana.demo`,
          }))
        : [];

      const booking = await apiFetch<any>("/bookings", {
        method: "POST",
        body: JSON.stringify({
          booking_type: checkoutDraft!.booking_type,
          title: checkoutDraft!.title,
          check_in_date: checkoutDraft!.check_in_date,
          check_out_date: checkoutDraft!.check_out_date,
          guests_count: checkoutDraft!.guests_count,
          coupon_code: coupon || undefined,
          special_requests: specialRequests,
          guest_name: guestName || user.full_name,
          guest_email: guestEmail || user.email,
          guest_phone: guestPhone,
          split_members: splitMembers,
          items: checkoutDraft!.items.map((it) => ({
            item_type: it.item_type,
            item_ref_id: it.item_ref_id,
            quantity: it.quantity,
            nights: it.nights,
          })),
        }),
      });

      const idemKey = `idem_${booking.id}_${Date.now()}`;
      await apiFetch<any>(`/bookings/${booking.id}/pay`, {
        method: "POST",
        body: JSON.stringify({
          gateway,
          method: splitEnabled ? "split" : method,
          idempotency_key: idemKey,
        }),
      });

      router.push(`/booking-confirmation/${booking.id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 lg:px-5 py-8 pb-20">
      <h1 className="font-heading text-3xl font-extrabold text-[#111111] mb-2">Unified Checkout</h1>
      <p className="text-[13px] text-[#525252] mb-6">Sandbox payment mode — no real cards are charged and raw card data is never stored.</p>

      {!user && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3 text-[13px]">
          <span className="text-amber-900 font-medium">Sign in (or use demo login) to lock inventory & complete checkout.</span>
          <Link href="/login" className="px-4 py-2 rounded-xl bg-[#111111] text-white font-bold shrink-0">Login Now</Link>
        </div>
      )}

      {error && <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px]">{error}</div>}

      <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#111111]">1. Primary Guest Details</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <input value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Full name" required className="h-11 px-3.5 rounded-xl border border-slate-200 text-[13px]" />
              <input type="email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} placeholder="Email" required className="h-11 px-3.5 rounded-xl border border-slate-200 text-[13px]" />
              <input value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} placeholder="Phone (optional)" className="h-11 px-3.5 rounded-xl border border-slate-200 text-[13px] sm:col-span-2" />
            </div>
            <textarea value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} rows={2} placeholder="Special requests (early check-in, dietary preference, surprise note…)" className="w-full p-3 rounded-xl border border-slate-200 text-[13px]" />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#111111] flex items-center gap-2"><Users className="w-5 h-5 text-[#DC2626]" /> 2. Optional Split Payment</h2>
            <label className="inline-flex items-center gap-2 text-[13px] font-semibold cursor-pointer">
              <input type="checkbox" checked={splitEnabled} onChange={(e) => setSplitEnabled(e.target.checked)} className="accent-[#EC0101]" />
              Generate individual split payment links for friends
            </label>
            {splitEnabled && (
              <div className="flex items-center gap-3 text-[13px]">
                <span>Number of members:</span>
                <input type="number" min={2} max={12} value={splitCount} onChange={(e) => setSplitCount(Number(e.target.value))} className="w-20 h-9 px-2 rounded-lg border border-slate-200 font-bold" />
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#111111] flex items-center gap-2"><CreditCard className="w-5 h-5 text-[#EC0101]" /> 3. Sandbox Payment Gateway</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["razorpay", "Razorpay Sandbox (India · UPI/Cards)"],
                ["stripe", "Stripe Sandbox (International Cards)"],
              ].map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setGateway(id as any)}
                  className={`p-3 rounded-xl border text-left text-[12px] font-bold ${gateway === id ? "border-[#EC0101] bg-[#EC0101]/8 text-[#111111]" : "border-slate-200"}`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                ["upi", "UPI"],
                ["card", "Credit / Debit Card"],
                ["netbanking", "Net Banking"],
                ["payment_link", "Payment Link"],
              ].map(([id, lbl]) => (
                <button key={id} type="button" onClick={() => setMethod(id)} className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold ${method === id ? "bg-[#111111] text-white" : "bg-neutral-50 text-[#262626]"}`}>
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="bg-white rounded-3xl border border-slate-200 shadow-float p-6 space-y-4 sticky top-28">
          <h3 className="font-heading text-lg font-bold text-[#111111]">Order Summary</h3>
          <div className="p-3 rounded-xl bg-neutral-50">
            <p className="font-bold text-[14px] text-[#111111]">{checkoutDraft.title}</p>
            <p className="text-[12px] text-[#525252] mt-0.5">{checkoutDraft.subtitle}</p>
            <p className="text-[11px] font-semibold text-[#EC0101] mt-1">{checkoutDraft.guests_count} guest(s) · {checkoutDraft.items.length} line item(s)</p>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#525252] mb-1">Apply Demo Coupon</label>
            <div className="relative">
              <Tag className="w-4 h-4 text-[#525252] absolute left-3 top-1/2 -translate-y-1/2" />
              <input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="TRIVANA15 / PARTY20 / FLYINTL" className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 text-[12px] font-mono font-bold uppercase" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex justify-between font-heading font-extrabold text-[16px] text-[#111111]">
            <span>Est. Payable</span>
            <span>{formatMoney(checkoutDraft.estimated_total_minor, currency)}</span>
          </div>
          <p className="text-[11px] text-[#525252]">Final price, coupon & taxes are recalculated authoritatively on the server.</p>
          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-[#EC0101] hover:bg-[#C40000] text-white font-bold text-[14px] inline-flex items-center justify-center gap-2 shadow-md shadow-[#EC0101]/25"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {user ? "Confirm & Pay (Sandbox)" : "Login to Complete"}
          </button>
          <p className="text-[11px] text-center text-[#16A34A] inline-flex items-center justify-center gap-1 w-full">
            <ShieldCheck className="w-3.5 h-3.5" /> Idempotent payment protection enabled
          </p>
        </aside>
      </form>
    </div>
  );
}
