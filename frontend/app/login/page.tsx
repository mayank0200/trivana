"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, Smartphone, Loader2, ShieldCheck } from "lucide-react";
import { apiFetch, DEMO_MODE, setStoredToken } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { BrandLogo } from "@/components/BrandLogo";

const DEMO_ACCOUNTS = [
  { label: "Customer", email: "customer@trivana.demo", pwd: "Trivana@123" },
  { label: "Property Owner", email: "partner@trivana.demo", pwd: "Trivana@123" },
  { label: "Event Vendor", email: "vendor@trivana.demo", pwd: "Trivana@123" },
  { label: "Admin", email: "admin@trivana.demo", pwd: "Admin@123" },
];

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAppStore((s) => s.setUser);
  const [email, setEmail] = useState("customer@trivana.demo");
  const [password, setPassword] = useState("Trivana@123");
  const [otpMode, setOtpMode] = useState(false);
  const [phone, setPhone] = useState("+91 9876543210");
  const [otp, setOtp] = useState("123456");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = otpMode
        ? await apiFetch<any>("/auth/otp/verify", {
            method: "POST",
            body: JSON.stringify({ phone, otp }),
          })
        : await apiFetch<any>("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
          });
      setStoredToken(res.access_token);
      setUser(res.user);
      if (res.user.role === "admin") router.push("/admin");
      else if (res.user.role === "partner") router.push("/partner/dashboard");
      else if (res.user.role === "vendor") router.push("/vendor/dashboard");
      else router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleDemo() {
    setLoading(true);
    try {
      const res = await apiFetch<any>("/auth/google/demo", {
        method: "POST",
        body: JSON.stringify({}),
      });
      setStoredToken(res.access_token);
      setUser(res.user);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-float p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo />
          <h1 className="font-heading text-2xl font-extrabold text-[#111111] mt-5">
            Welcome back
          </h1>
          <p className="text-[13px] text-[#525252] mt-1">
            Sign in to manage trips, parties, wishlists & split payments.
          </p>
        </div>

        <div className="flex p-1 bg-neutral-50 rounded-xl mb-5 text-[13px] font-semibold">
          <button
            type="button"
            onClick={() => setOtpMode(false)}
            className={`flex-1 py-2 rounded-lg transition-colors ${!otpMode ? "bg-white text-[#111111] shadow-sm" : "text-[#525252]"}`}
          >
            Email Login
          </button>
          <button
            type="button"
            onClick={() => setOtpMode(true)}
            className={`flex-1 py-2 rounded-lg transition-colors ${otpMode ? "bg-white text-[#111111] shadow-sm" : "text-[#525252]"}`}
          >
            Mobile OTP (Demo)
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px]">
            {error}
          </div>
        )}

        <form onSubmit={submitLogin} className="space-y-4">
          {!otpMode ? (
            <>
              <div>
                <label className="block text-[12px] font-bold text-[#262626] mb-1">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#525252] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 text-[14px] focus:outline-none focus:border-[#EC0101]"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[12px] font-bold text-[#262626]">Password</label>
                  <Link href="/forgot-password" className="text-[12px] text-[#EC0101] font-medium hover:underline">
                    Forgot?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#525252] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 text-[14px] focus:outline-none focus:border-[#EC0101]"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-[12px] font-bold text-[#262626] mb-1">Mobile Number</label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-[#525252] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 text-[14px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#262626] mb-1">OTP (use 123456 in Demo Mode)</label>
                <input
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[14px] tracking-widest text-center font-bold"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-[#EC0101] hover:bg-[#C40000] text-white font-bold text-[14px] inline-flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Sign In
          </button>
        </form>

        <button
          type="button"
          onClick={handleGoogleDemo}
          className="mt-3 w-full h-11 rounded-xl border border-slate-200 hover:bg-slate-50 text-[13px] font-semibold text-[#262626]"
        >
          Continue with Google (Demo OAuth)
        </button>

        {DEMO_MODE && (
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#525252] flex items-center gap-1 mb-2.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" /> Quick Demo Accounts
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setOtpMode(false);
                    setEmail(acc.email);
                    setPassword(acc.pwd);
                  }}
                  className="text-left p-2.5 rounded-xl bg-neutral-50 hover:bg-[#EC0101]/10 border border-slate-200 transition-colors"
                >
                  <p className="text-[12px] font-bold text-[#111111]">{acc.label}</p>
                  <p className="text-[10px] text-[#525252] truncate">{acc.email}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="mt-5 text-center text-[13px] text-[#525252]">
          New to TRIVANA?{" "}
          <Link href="/signup" className="text-[#EC0101] font-bold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
