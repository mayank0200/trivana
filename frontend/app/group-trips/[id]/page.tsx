"use client";

import { use, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Copy, Send, Vote, Wallet } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function GroupDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const qc = useQueryClient();
  const { currency, user } = useAppStore();
  const [chatMsg, setChatMsg] = useState("");
  const [expTitle, setExpTitle] = useState("");
  const [expAmt, setExpAmt] = useState("");
  const [copied, setCopied] = useState(false);

  const actorName = user?.full_name || "Guest Traveller";

  const { data: g, isLoading } = useQuery({
    queryKey: ["group", id],
    queryFn: () => apiFetch<any>(`/groups/${id}`),
  });

  if (isLoading) return <div className="max-w-5xl mx-auto p-10 h-96 bg-slate-200 animate-pulse rounded-3xl m-8" />;
  if (!g) return <div className="max-w-xl mx-auto p-16 text-center text-[#525252]">Group not found.</div>;

  async function sendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatMsg.trim()) return;
    await apiFetch(`/groups/${id}/messages`, {
      method: "POST",
      body: JSON.stringify({ sender_name: actorName, message: chatMsg }),
    });
    setChatMsg("");
    qc.invalidateQueries({ queryKey: ["group", id] });
  }

  async function vote(pollId: number, option: string) {
    await apiFetch(`/groups/${id}/polls/${pollId}/vote`, {
      method: "POST",
      body: JSON.stringify({ voter_name: actorName, option_text: option }),
    });
    qc.invalidateQueries({ queryKey: ["group", id] });
  }

  async function addExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!expTitle || !expAmt) return;
    await apiFetch(`/groups/${id}/expenses`, {
      method: "POST",
      body: JSON.stringify({
        title: expTitle,
        paid_by_name: actorName,
        amount_minor: Math.round(Number(expAmt) * 100),
        split_mode: "equal",
      }),
    });
    setExpTitle("");
    setExpAmt("");
    qc.invalidateQueries({ queryKey: ["group", id] });
  }

  async function markPaid(memberId: number) {
    await apiFetch(`/groups/${id}/members/${memberId}/mark-paid`, { method: "POST" });
    qc.invalidateQueries({ queryKey: ["group", id] });
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-5 py-8 pb-20 space-y-6">
      <div className="bg-[#111111] text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">Invite Code: {g.invite_code}</span>
          <h1 className="font-heading text-3xl font-extrabold mt-1">{g.title}</h1>
          <p className="text-[14px] text-slate-300 mt-1">{g.destination} · {g.travel_dates_text}</p>
        </div>
        <div className="space-y-2 md:min-w-[260px]">
          <div className="flex justify-between text-[13px] font-bold">
            <span>Split Payment Progress</span>
            <span>{g.payment_progress_pct}%</span>
          </div>
          <div className="h-3 rounded-full bg-white/15 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#DC2626] to-[#16A34A] transition-all" style={{ width: `${g.payment_progress_pct}%` }} />
          </div>
          <div className="flex justify-between text-[11px] text-slate-300">
            <span>Paid: {formatMoney(g.total_paid_minor, currency)}</span>
            <span>Target: {formatMoney(g.total_due_minor, currency)}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="mt-1 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#FCA5A5]"
          >
            <Copy className="w-3.5 h-3.5" /> {copied ? "Invite link copied!" : "Copy shareable invite link"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Members & Splits */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
            <h2 className="font-heading text-lg font-bold text-[#111111] mb-4 flex items-center gap-2"><Wallet className="w-5 h-5 text-[#EC0101]" /> Members & Payment Status</h2>
            <div className="space-y-2.5">
              {(g.members ?? []).map((m: any) => (
                <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-neutral-50">
                  <div>
                    <p className="font-bold text-[13px] text-[#111111]">{m.member_name} <span className="text-[11px] font-normal text-[#525252]">({m.role})</span></p>
                    <p className="text-[11px] text-[#525252]">Paid {formatMoney(m.paid_share_minor, currency)} of {formatMoney(m.due_share_minor, currency)}</p>
                  </div>
                  {m.status === "paid" ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#16A34A]/15 text-[#15803D] text-[11px] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                    </span>
                  ) : (
                    <button type="button" onClick={() => markPaid(m.id)} className="px-3 py-1.5 rounded-lg bg-[#EC0101] text-white text-[11px] font-bold">
                      Simulate Split Pay
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Polls */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#111111] flex items-center gap-2"><Vote className="w-5 h-5 text-[#EC0101]" /> Group Voting Polls</h2>
            {(g.polls ?? []).map((poll: any) => (
              <div key={poll.id} className="space-y-2">
                <p className="font-bold text-[14px] text-[#111111]">{poll.question}</p>
                {(poll.options ?? []).map((opt: string) => {
                  const votes = poll.tally?.[opt] ?? 0;
                  const pct = poll.total_votes > 0 ? Math.round((votes / poll.total_votes) * 100) : 0;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => vote(poll.id, opt)}
                      className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-[#EC0101] relative overflow-hidden"
                    >
                      <div className="absolute inset-y-0 left-0 bg-[#EC0101]/10 transition-all" style={{ width: `${pct}%` }} />
                      <div className="relative flex justify-between text-[13px] font-semibold">
                        <span>{opt}</span>
                        <span className="text-[#EC0101]">{votes} vote(s) · {pct}%</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Expense Tracker */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#111111]">Shared Expense Tracker</h2>
            <form onSubmit={addExpense} className="flex flex-col sm:flex-row gap-2">
              <input value={expTitle} onChange={(e) => setExpTitle(e.target.value)} placeholder="Expense (e.g. Fuel, Cafe, Cake)" className="flex-1 h-10 px-3 rounded-xl border border-slate-200 text-[13px]" />
              <input type="number" value={expAmt} onChange={(e) => setExpAmt(e.target.value)} placeholder="Amount (₹)" className="w-36 h-10 px-3 rounded-xl border border-slate-200 text-[13px]" />
              <button type="submit" className="h-10 px-4 rounded-xl bg-[#111111] text-white text-[13px] font-bold">Add Split</button>
            </form>
            <div className="space-y-2">
              {(g.expenses ?? []).map((ex: any) => (
                <div key={ex.id} className="flex justify-between p-3 rounded-xl bg-neutral-50 text-[13px]">
                  <div>
                    <p className="font-bold text-[#111111]">{ex.title}</p>
                    <p className="text-[11px] text-[#525252]">Paid by {ex.paid_by_name} · Equal split</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-[#111111]">{formatMoney(ex.amount_minor, currency)}</p>
                    {ex.splits?.per_person_minor && (
                      <p className="text-[11px] text-[#EC0101]">{formatMoney(ex.splits.per_person_minor, currency)}/person</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Group Chat */}
        <aside className="bg-white rounded-2xl border border-slate-200 shadow-card flex flex-col h-[560px] overflow-hidden">
          <div className="px-4 py-3 bg-[#111111] text-white font-heading font-bold text-[14px]">Group Chat</div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-neutral-50">
            {(g.messages ?? []).map((ms: any) => (
              <div key={ms.id} className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm text-[13px]">
                <p className="text-[11px] font-bold text-[#EC0101]">{ms.sender_name}</p>
                <p className="text-[#111111] mt-0.5">{ms.message}</p>
              </div>
            ))}
          </div>
          <form onSubmit={sendChat} className="p-3 border-t border-slate-200 flex gap-2">
            <input value={chatMsg} onChange={(e) => setChatMsg(e.target.value)} placeholder="Type a message…" className="flex-1 h-10 px-3 rounded-xl bg-neutral-50 text-[13px]" />
            <button type="submit" className="w-10 h-10 rounded-xl bg-[#EC0101] text-white flex items-center justify-center"><Send className="w-4 h-4" /></button>
          </form>
        </aside>
      </div>
    </div>
  );
}
