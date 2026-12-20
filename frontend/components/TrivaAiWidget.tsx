"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bot, Send, Sparkles, X, ArrowUpRight, Loader2 } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAppStore } from "@/lib/store";

interface Msg {
  role: "user" | "assistant";
  content: string;
  plan?: any;
}

export function TrivaAiWidget() {
  const { aiWidgetOpen, setAiWidgetOpen, aiInitialPrompt, language, setLanguage, currency } = useAppStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi! I’m TRIVA AI — your travel & celebration concierge. Ask me in English, Hindi, or Hinglish to plan trips, villas, budgets, or tonight’s party!",
    },
  ]);

  useEffect(() => {
    if (aiWidgetOpen && aiInitialPrompt) {
      setInput(aiInitialPrompt);
    }
  }, [aiWidgetOpen, aiInitialPrompt]);

  async function sendMessage(text?: string) {
    const prompt = (text ?? input).trim();
    if (!prompt || loading) return;
    setMessages((m) => [...m, { role: "user", content: prompt }]);
    setInput("");
    setLoading(true);
    try {
      const res = await apiFetch<{ reply: string; plan: any }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: prompt,
          session_key: "floating-widget",
          language,
        }),
      });
      setMessages((m) => [...m, { role: "assistant", content: res.reply, plan: res.plan }]);
    } catch (err: any) {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: `Unable to reach TRIVA AI right now (${err.message}).` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!aiWidgetOpen && (
        <button
          type="button"
          onClick={() => setAiWidgetOpen(true)}
          aria-label="Open TRIVA AI assistant"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 inline-flex items-center gap-2 pl-3.5 pr-4 py-3 rounded-full bg-[#EC0101] hover:bg-[#C40000] text-white shadow-float hover:scale-[1.03] active:scale-[0.98] transition-transform no-print"
        >
          <Sparkles className="w-4 h-4" />
          <span className="text-[13px] font-bold tracking-tight">TRIVA AI</span>
        </button>
      )}

      {aiWidgetOpen && (
        <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[390px] h-[520px] max-h-[75vh] bg-white rounded-2xl shadow-float border border-slate-200 flex flex-col overflow-hidden no-print">
          {/* Header */}
          <div className="bg-[#111111] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#EC0101] to-[#DC2626] flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[13px] font-bold leading-none">TRIVA AI</p>
                <p className="text-[10px] text-slate-300 mt-0.5">Demo Inventory Connected</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="bg-white/10 text-white text-[11px] rounded-lg px-2 py-1 focus:outline-none"
                aria-label="AI Language"
              >
                <option className="text-slate-900" value="en">EN</option>
                <option className="text-slate-900" value="hi">Hindi</option>
                <option className="text-slate-900" value="hinglish">Hinglish</option>
              </select>
              <Link
                href="/ai-planner"
                onClick={() => setAiWidgetOpen(false)}
                className="text-slate-300 hover:text-white"
                title="Open full AI workspace"
              >
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <button type="button" onClick={() => setAiWidgetOpen(false)} className="text-slate-300 hover:text-white" aria-label="Close AI chat">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-neutral-50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-[#EC0101] text-white rounded-br-sm"
                      : "bg-white text-[#111111] border border-slate-200/80 rounded-bl-sm shadow-sm"
                  }`}
                >
                  {m.content}
                  {m.plan && (
                    <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-2">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-semibold text-[#111111]">
                          {m.plan.destination} · {m.plan.days}D · {m.plan.travellers} pax
                        </span>
                        <span className="font-bold text-[#EC0101]">
                          {formatMoney(m.plan.estimated_total_minor, currency)}
                        </span>
                      </div>
                      <div className="flex gap-1.5">
                        <Link
                          href={`/search?city=${encodeURIComponent(m.plan.destination)}`}
                          onClick={() => setAiWidgetOpen(false)}
                          className="flex-1 text-center py-1.5 rounded-lg bg-[#EC0101] text-white text-[11px] font-semibold"
                        >
                          View Stays
                        </Link>
                        <Link
                          href={m.plan.is_party ? "/plan-party" : "/trip-planner"}
                          onClick={() => setAiWidgetOpen(false)}
                          className="flex-1 text-center py-1.5 rounded-lg border border-slate-200 text-[#111111] text-[11px] font-semibold"
                        >
                          Customize
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-[12px] text-[#525252] px-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#EC0101]" />
                Checking TRIVANA inventory…
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto no-scrollbar">
            {[
              "5-day Manali trip for 6 friends under ₹60,000",
              "Birthday party in Jaipur tonight",
              "Bali honeymoon pool villa",
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="shrink-0 text-[11px] px-2.5 py-1 rounded-full bg-slate-100 hover:bg-[#EC0101]/10 hover:text-[#EC0101] text-[#262626] font-medium transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask destination, budget or party…"
              className="flex-1 h-10 px-3 rounded-xl bg-neutral-50 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#EC0101]/30"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-10 h-10 rounded-xl bg-[#EC0101] hover:bg-[#C40000] disabled:opacity-50 text-white flex items-center justify-center transition-colors"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
