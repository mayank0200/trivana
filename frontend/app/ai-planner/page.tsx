"use client";

import { useState } from "react";
import Link from "next/link";
import { Bot, Loader2, Send, Sparkles, CloudSun, AlertCircle } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";

const SAMPLES = [
  "We are 8 friends from Jaipur. Plan a 4-day Manali trip under ₹80,000 with a private party and mountain view villa.",
  "Plan a honeymoon in Bali for 5 days with a private pool villa.",
  "Organize a private birthday party in Jaipur tonight for 20 guests.",
  "Goa mein 4 din ka dost trip plan karo budget 45000",
];

export default function AiPlannerPage() {
  const { language, setLanguage, currency } = useAppStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<any[]>([
    {
      role: "assistant",
      content:
        "Welcome to TRIVA AI! Tell me your destination, budget, group size, or celebration idea in English, Hindi, or Hinglish. I’ll match real TRIVANA demo inventory and build a day-wise plan with transparent cost estimates.",
    },
  ]);

  async function send(text?: string) {
    const prompt = (text ?? input).trim();
    if (!prompt || loading) return;
    setMessages((m) => [...m, { role: "user", content: prompt }]);
    setInput("");
    setLoading(true);
    try {
      const res = await apiFetch<any>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: prompt, session_key: "workspace-main", language }),
      });
      setMessages((m) => [...m, { role: "assistant", content: res.reply, plan: res.plan, provider: res.provider }]);
    } catch (err: any) {
      setMessages((m) => [...m, { role: "assistant", content: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 lg:px-5 py-8 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#EC0101] to-[#DC2626] text-white flex items-center justify-center shadow-lg">
            <Bot className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111]">TRIVA AI Travel & Party Concierge</h1>
            <p className="text-[13px] text-[#525252]">Deterministic inventory-backed fallback active (configure Gemini or OpenAI key for live LLM).</p>
          </div>
        </div>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as any)}
          className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold"
        >
          <option value="en">English</option>
          <option value="hi">हिन्दी (Hindi)</option>
          <option value="hinglish">Hinglish</option>
        </select>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-float overflow-hidden flex flex-col min-h-[540px]">
        <div className="flex-1 p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[60vh] bg-neutral-50">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[92%] sm:max-w-[82%] rounded-2xl p-4 text-[14px] leading-relaxed ${
                  m.role === "user"
                    ? "bg-[#EC0101] text-white"
                    : "bg-white border border-slate-200 shadow-sm text-[#111111]"
                }`}
              >
                <p className="whitespace-pre-line">{m.content}</p>
                {m.plan && (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-neutral-50 rounded-xl p-3">
                      <div>
                        <p className="font-heading font-bold text-[#111111]">
                          {m.plan.destination} · {m.plan.days} Days · {m.plan.travellers} pax
                        </p>
                        <p className="text-[11px] text-[#525252] inline-flex items-center gap-1">
                          <CloudSun className="w-3.5 h-3.5" /> {m.plan.weather?.temp_c}°C · {m.plan.weather?.condition}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-heading font-extrabold text-[#EC0101] text-lg">{formatMoney(m.plan.estimated_total_minor, currency)}</p>
                        <p className="text-[11px] text-[#525252]">{formatMoney(m.plan.estimated_per_person_minor, currency)} / person (est.)</p>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 text-[12px]">
                      {(m.plan.itinerary_days ?? []).map((d: any) => (
                        <div key={d.day} className="p-3 rounded-xl border border-slate-200">
                          <p className="font-bold text-[#111111]">Day {d.day}: {d.title}</p>
                          <ul className="mt-1 list-disc list-inside text-[#404040] space-y-0.5">
                            {(d.activities ?? []).map((a: string, idx: number) => <li key={idx}>{a}</li>)}
                          </ul>
                        </div>
                      ))}
                    </div>

                    {(m.plan.recommended_properties ?? []).length > 0 && (
                      <div className="text-[12px]">
                        <p className="font-bold text-[#111111] mb-1.5">Matched Demo Stays</p>
                        <div className="flex flex-wrap gap-2">
                          {m.plan.recommended_properties.map((rp: any) => (
                            <Link
                              key={rp.id}
                              href={rp.property_type === "villa" ? `/villas/${rp.id}` : `/hotels/${rp.id}`}
                              className="px-3 py-1.5 rounded-xl bg-neutral-50 hover:bg-[#EC0101]/10 border border-slate-200 font-semibold text-[#111111]"
                            >
                              {rp.name} · {formatMoney(rp.price_per_night_minor, currency)}/n
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded-lg flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {m.plan.disclaimer}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      <Link href={`/search?city=${encodeURIComponent(m.plan.destination)}`} className="px-4 py-2 rounded-xl bg-[#EC0101] text-white text-[12px] font-bold">
                        Check Availability
                      </Link>
                      <Link href={m.plan.is_party ? "/plan-party" : "/trip-planner"} className="px-4 py-2 rounded-xl border border-slate-200 text-[#111111] text-[12px] font-bold">
                        Customize Plan
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="inline-flex items-center gap-2 text-[13px] text-[#525252]">
              <Loader2 className="w-4 h-4 animate-spin text-[#EC0101]" /> Building personalized plan from inventory…
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-slate-200 space-y-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {SAMPLES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="shrink-0 text-[11px] px-3 py-1.5 rounded-full bg-neutral-50 hover:bg-[#EC0101]/10 text-[#262626] font-medium"
              >
                {s}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask TRIVA AI to plan a trip or private celebration…"
              className="flex-1 h-12 px-4 rounded-xl bg-neutral-50 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#EC0101]/30"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-5 h-12 rounded-xl bg-[#EC0101] hover:bg-[#C40000] text-white font-bold inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" /> Generate <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
