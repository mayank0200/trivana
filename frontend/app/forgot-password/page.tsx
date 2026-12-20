"use client";

import { useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch<any>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    setMsg(res.message);
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-card p-8">
        <h1 className="font-heading text-2xl font-extrabold text-[#111111]">Reset Password</h1>
        <p className="text-[13px] text-[#525252] mt-1">Enter your registered email to receive a reset link.</p>
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-[14px]"
          />
          <button type="submit" className="w-full h-11 rounded-xl bg-[#EC0101] text-white font-bold text-[14px]">
            Send Reset Link
          </button>
        </form>
        {msg && <p className="mt-4 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-[13px]">{msg}</p>}
        <p className="mt-4 text-[13px] text-[#525252]">
          <Link href="/login" className="text-[#EC0101] font-semibold">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}
