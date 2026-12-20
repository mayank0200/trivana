"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { apiFetch, setStoredToken } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { BrandLogo } from "@/components/BrandLogo";

export default function SignupPage() {
  const router = useRouter();
  const setUser = useAppStore((s) => s.setUser);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("Jaipur");
  const [role, setRole] = useState("customer");
  const [businessName, setBusinessName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch<any>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          city,
          role,
          business_name: businessName || undefined,
        }),
      });
      setStoredToken(res.access_token);
      setUser(res.user);
      if (role === "partner") router.push("/partner/dashboard");
      else if (role === "vendor") router.push("/vendor/dashboard");
      else router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-float p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <BrandLogo />
          <h1 className="font-heading text-2xl font-extrabold text-[#111111] mt-5">
            Create your TRIVANA account
          </h1>
          <p className="text-[13px] text-[#525252] mt-1">
            Earn 500 welcome loyalty points on signup (demo).
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px]">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-bold text-[#262626] mb-1">Account Type</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[14px] font-medium"
            >
              <option value="customer">Traveller / Event Host</option>
              <option value="partner">Property Owner (Partner)</option>
              <option value="vendor">Event Vendor</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-bold text-[#262626] mb-1">Full Name</label>
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[14px]" />
          </div>
          {(role === "partner" || role === "vendor") && (
            <div>
              <label className="block text-[12px] font-bold text-[#262626] mb-1">Business Name</label>
              <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[14px]" />
            </div>
          )}
          <div>
            <label className="block text-[12px] font-bold text-[#262626] mb-1">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[14px]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-bold text-[#262626] mb-1">City</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[14px]" />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#262626] mb-1">Password</label>
              <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[14px]" />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-[#EC0101] hover:bg-[#C40000] text-white font-bold text-[14px] inline-flex items-center justify-center gap-2 mt-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Create Account
          </button>
        </form>

        <p className="mt-5 text-center text-[13px] text-[#525252]">
          Already registered?{" "}
          <Link href="/login" className="text-[#EC0101] font-bold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
