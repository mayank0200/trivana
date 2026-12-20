export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-14 pb-20 space-y-5">
      <h1 className="font-heading text-3xl font-extrabold text-[#111111]">About TRIVANA</h1>
      <p className="text-[15px] text-[#404040] leading-relaxed">
        <strong>TRIVANA — Travel. Stay. Celebrate.</strong> is an all-in-one travel, hospitality, event management, and lifestyle booking platform. Our mission is simple: from booking your journey to organizing your celebration, everything lives in one intelligent workspace.
      </p>
      <p className="text-[14px] text-[#404040] leading-relaxed">
        This repository runs locally in <strong>Demo Mode</strong> using realistic fictional inventory, sandbox payment gateways, and a deterministic fallback AI assistant so every feature can be tested without paid external credentials.
      </p>
    </div>
  );
}
