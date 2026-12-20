export default function HelpPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 pb-20 space-y-5">
      <h1 className="font-heading text-3xl font-extrabold text-[#111111]">Help Center & FAQs</h1>
      {[
        ["How does Demo Mode work?", "All stays, transport routes, offers, reviews, and payment confirmations operate on sandbox/seeded data so you can explore the full end-to-end platform without real charges."],
        ["Can I cancel a demo booking?", "Yes — open My Trips & Bookings and click Cancel to trigger our cancellation policy calculator and refund queue."],
        ["How do I switch TRIVA AI languages?", "Use the EN / Hindi / Hinglish selector in the floating TRIVA AI chat widget or the full /ai-planner workspace."],
      ].map(([q, a]) => (
        <div key={q} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
          <h2 className="font-heading font-bold text-[#111111]">{q}</h2>
          <p className="text-[13px] text-[#404040] mt-1">{a}</p>
        </div>
      ))}
    </div>
  );
}
