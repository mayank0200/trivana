"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [resp, setResp] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch<any>("/support", { method: "POST", body: JSON.stringify({ name, email, subject, message }) });
    setResp(res.message);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-12 pb-20">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-8 space-y-4">
        <h1 className="font-heading text-2xl font-extrabold text-[#111111]">Contact Support</h1>
        <p className="text-[13px] text-[#525252]">Submit a support ticket directly into the TRIVANA database.</p>
        {resp && <p className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-[13px]">{resp}</p>}
        <form onSubmit={submit} className="space-y-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[13px]" />
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[13px]" />
          <input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="w-full h-11 px-3 rounded-xl border border-slate-200 text-[13px]" />
          <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="w-full p-3 rounded-xl border border-slate-200 text-[13px]" />
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#EC0101] text-white font-bold text-[13px]">Submit Ticket</button>
        </form>
      </div>
    </div>
  );
}
